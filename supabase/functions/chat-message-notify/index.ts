import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { z } from 'npm:zod@4'
import { sendTemplateEmail } from '../_shared/transactional-email-templates/send-email.ts'
import { chatEmailData, eligibleChatEvent } from './policy.ts'

const Input = z.object({ messageId: z.uuid() }).strict()
const respond = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return respond({ error: 'Método não permitido' }, 405)
  const authorization = req.headers.get('Authorization')
  if (!authorization?.startsWith('Bearer ')) return respond({ error: 'Entre na sua conta' }, 401)
  const caller = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_ANON_KEY') ?? '', { global: { headers: { Authorization: authorization } }, auth: { persistSession: false } })
  const { data: auth, error: authError } = await caller.auth.getUser()
  if (authError || !auth.user) return respond({ error: 'Sessão inválida' }, 401)
  let input: z.infer<typeof Input>
  try {
    const parsed = Input.safeParse(await req.json())
    if (!parsed.success) return respond({ error: 'Mensagem inválida' }, 400)
    input = parsed.data
  } catch { return respond({ error: 'Pedido inválido' }, 400) }
  const { data: message, error: readError } = await caller.from('conversation_messages').select('id, conversation_id, sender_id, created_at').eq('id', input.messageId).maybeSingle()
  if (readError || !message || message.sender_id !== auth.user.id) return respond({ error: 'Mensagem indisponível' }, 404)
  const { data: conversation } = await caller.from('conversations').select('kind').eq('id', message.conversation_id).maybeSingle()
  if (!conversation || !eligibleChatEvent(message, auth.user.id, conversation.kind)) return respond({ sent: false, reason: 'event_not_eligible' })
  const recipient = Deno.env.get('CHAT_TEAM_EMAIL')?.trim()
  if (!recipient || !z.email().safeParse(recipient).success) return respond({ sent: false, reason: 'team_email_not_configured' })
  const { data: attachment, error: attachmentError } = await caller.from('conversation_attachments').select('id').eq('message_id', message.id).limit(1)
  if (attachmentError) return respond({ error: 'Não foi possível verificar o comprovativo' }, 500)
  try {
    return respond(await sendTemplateEmail('chat-team-alert', recipient, {
      templateData: chatEmailData(message.conversation_id, message.created_at, Boolean(attachment?.length)),
      idempotencyKey: `chat-team-alert-${message.id}`,
    }))
  } catch (error) {
    const failure = error as { status?: number; code?: string; retryAfterSeconds?: number }
    console.error('Chat alert failed', { status: failure.status, code: failure.code })
    return respond({ error: 'Aviso por email indisponível; mensagem guardada', code: failure.code || 'email_failed', ...(failure.status === 429 ? { retryAfterSeconds: failure.retryAfterSeconds ?? 60 } : {}) }, failure.status === 429 ? 429 : 502)
  }
})