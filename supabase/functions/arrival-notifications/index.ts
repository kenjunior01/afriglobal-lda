import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { authenticateCronRequest } from '../_shared/cron-auth.ts';

const respond = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
});

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const denied = authenticateCronRequest(req);
  if (denied) return denied;
  if (req.method !== 'POST') return respond({ error: 'Método não permitido' }, 405);
  try {
    const service = createClient(Deno.env.get('SUPABASE_URL') || '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '');
    const { data, error } = await service.rpc('process_arrival_notifications');
    if (error) {
      console.error('Arrival notification processing failed', error.message);
      return respond({ error: 'Não foi possível processar os avisos.' }, 500);
    }
    return respond({ ok: true, ...data });
  } catch {
    return respond({ error: 'Não foi possível processar os avisos.' }, 500);
  }
});
