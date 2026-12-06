import { useEnglishCopy } from '@/lib/english-copy';
import { useLang } from '@/contexts/LanguageContext';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, type UIMessage, isToolUIPart } from 'ai';
import { Plus, Copy } from 'lucide-react';
import { toast } from 'sonner';
import Header from '@/components/Header';
import PanelBackground from '@/components/PanelBackground';
import BrandLogo from '@/components/BrandLogo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Conversation, ConversationContent, ConversationScrollButton } from '@/components/ai-elements/conversation';
import { Message, MessageContent, MessageResponse } from '@/components/ai-elements/message';
import { PromptInput, PromptInputTextarea, PromptInputFooter, PromptInputSubmit } from '@/components/ai-elements/prompt-input';
import { Tool, ToolHeader, ToolContent } from '@/components/ai-elements/tool';
import { Shimmer } from '@/components/ai-elements/shimmer';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { openConversation } from '@/lib/conversations';
import type { Tables } from '@/integrations/supabase/types';

function AiConversation({ id, initial }: { id: string; initial: UIMessage[] }) {
  const tr = useEnglishCopy();
  const { lang } = useLang();
  const [text, setText] = useState('');
  const textarea = useRef<HTMLTextAreaElement>(null);
  const lastInput = useRef('');
  const { messages, sendMessage, status, stop, error } = useChat({ id, messages: initial, transport: new DefaultChatTransport({ api: `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/platform-ai`, body: { conversationId: id }, headers: async () => { const { data } = await supabase.auth.getSession(); return { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${data.session?.access_token || ''}` }; } }) });
  useEffect(() => { if (status === "error" && lastInput.current) setText(previous => previous || lastInput.current); if (status === 'ready' || status === 'error') textarea.current?.focus(); }, [status]);
  return <div className="min-w-0 flex flex-col">
    <Conversation className="h-[480px]"><ConversationContent>{messages.length === 0 && <div className="py-20 text-center"><BrandLogo variant="auth" /><p className="mt-4 text-sm text-muted-foreground">{tr("IA AfriGlobal")}</p></div>}{messages.map(message => <Message key={message.id} from={message.role}><MessageContent>{message.parts.map((part, index) => part.type === 'text' ? <MessageResponse key={index}>{part.text}</MessageResponse> : part.type === 'reasoning' ? <details key={index} className="text-xs text-muted-foreground"><summary>{tr("Análise")}</summary>{part.text}</details> : isToolUIPart(part) ? <Tool key={index} defaultOpen={false}><ToolHeader type="tool-query" state={part.state} title={tr(part.type === 'tool-myOrders' ? 'Os meus pedidos' : part.type === 'tool-currency' ? 'Câmbio' : 'Consulta de rota')} /><ToolContent><p className="text-xs text-muted-foreground">{tr(part.state === 'output-available' ? 'Consulta concluída' : part.state === 'output-error' ? 'Não foi possível concluir a consulta' : 'A consultar informação…')}</p>{part.state === 'output-available' && <p className="text-xs">{lang === 'en' ? 'The answer above uses the authorized result of this query.' : 'A resposta acima usa o resultado autorizado desta consulta.'}</p>}</ToolContent></Tool> : null)}</MessageContent>{message.role === "assistant" && <Button variant="ghost" size="icon" className="h-8 w-8" title={lang === "en" ? "Copy answer" : "Copiar resposta"} aria-label={lang === "en" ? "Copy answer" : "Copiar resposta"} onClick={async () => { try { await navigator.clipboard.writeText(message.parts.filter(part => part.type === "text").map(part => part.type === "text" ? part.text : "").join("\n")); } catch { toast.error(tr("Não foi possível copiar.")); } }}><Copy className="h-3.5 w-3.5" /></Button>}</Message>)}{status === 'submitted' && <Shimmer>{tr("A consultar…")}</Shimmer>}</ConversationContent><ConversationScrollButton /></Conversation>
    <div className="p-3 border-t border-border space-y-2">{error && <p role="alert" className="text-sm text-destructive">{tr("Não foi possível obter uma resposta agora. Tente novamente mais tarde.")}</p>}<PromptInput onSubmit={async () => { if (!text.trim() || status === 'streaming' || status === 'submitted') return; const value = text; lastInput.current = value; setText(''); textarea.current?.focus(); try { await sendMessage({ text: value }); } catch { setText(value); } }}><PromptInputTextarea ref={textarea} autoFocus maxLength={6000} disabled={status === "streaming" || status === "submitted"} aria-label={tr("Mensagem para IA")} placeholder={tr("Pergunte sobre os seus pedidos ou serviços…")} value={text} onChange={event => setText(event.target.value)} /><PromptInputFooter className="justify-end"><PromptInputSubmit status={status} onStop={stop} disabled={!text.trim() && status !== 'streaming' && status !== 'submitted'} /></PromptInputFooter></PromptInput><p className="text-[10px] text-muted-foreground">{tr("Histórico na sua conta. A IA só consulta dados autorizados; respostas não confirmam pagamentos nem alteram pedidos.")}</p></div>
  </div>;
}
export default function AiPage() {
  const tr = useEnglishCopy();
  const { lang } = useLang();
  const { user, loading } = useAuth();
  const { threadId } = useParams();
  const navigate = useNavigate();
  const [threads, setThreads] = useState<Tables<'conversations'>[]>([]);
  const [initial, setInitial] = useState<UIMessage[] | null>(null);
  const [title, setTitle] = useState('');
  const [failed, setFailed] = useState('');
  useEffect(() => { if (!loading && !user) navigate('/auth'); }, [loading, user, navigate]);
  useEffect(() => { let active = true; setThreads([]); if (!user) return; supabase.from('conversations').select('*').eq('kind', 'ai').eq('owner_id', user.id).order('updated_at', { ascending: false }).then(({ data, error }) => { if (!active) return; if (error) setFailed(tr('Não foi possível carregar as conversas.')); else setThreads(data || []); }); return () => { active = false; }; }, [user, threadId, tr]);
  useEffect(() => { let active = true; setInitial(null); setFailed(''); if (!threadId || !user) return; supabase.from('ai_conversation_history').select('messages').eq('conversation_id', threadId).eq('owner_id', user.id).single().then(({ data, error }) => { if (!active) return; if (error) setFailed(tr("Conversa indisponível ou sem autorização.")); else setInitial(data.messages as unknown as UIMessage[]); }); return () => { active = false; }; }, [threadId, user, tr]);
  if (!user) return null;
  return <div className="relative isolate min-h-screen"><PanelBackground variant="account" /><Header /><main className="container max-w-6xl mx-auto px-4 py-5"><div className="flex flex-wrap gap-3 justify-between items-center mb-4"><h1 className="font-display text-2xl font-bold">{tr("IA AfriGlobal")}</h1><Button asChild variant="outline"><Link to="/mensagens">{tr("Mensagens")}</Link></Button></div><div className="grid md:grid-cols-[260px_minmax(0,1fr)] border border-border bg-card/95 rounded-lg overflow-hidden"><aside className="p-3 border-b md:border-b-0 md:border-r border-border space-y-3"><Input aria-label={tr("Título da nova conversa")} placeholder={tr("Assunto da conversa")} maxLength={120} value={title} onChange={event => setTitle(event.target.value)} /><Button className="w-full" onClick={async () => { try { const id = await openConversation('ai', null, title || tr('Nova conversa IA')); setTitle(''); navigate(`/ia/${id}`); } catch { toast.error(tr("Não foi possível criar a conversa.")); } }}><Plus />{tr("Nova conversa")}</Button><nav className="max-h-44 md:max-h-[540px] overflow-y-auto space-y-1">{threads.map(thread => <Button asChild key={thread.id} variant={thread.id === threadId ? 'secondary' : 'ghost'} className="w-full h-auto py-3 justify-start whitespace-normal"><Link to={`/ia/${thread.id}`}>{thread.title}</Link></Button>)}</nav></aside>{initial && threadId ? <AiConversation key={threadId} id={threadId} initial={initial} /> : <div className="p-12 text-center min-h-80"><BrandLogo variant="auth" /><p className="mt-4 text-muted-foreground">{failed || tr(threadId ? 'A carregar…' : 'Escolha ou crie uma conversa.')}</p></div>}</div></main></div>;
}