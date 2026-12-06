import { useEnglishCopy } from '@/lib/english-copy';
import { useLang } from '@/contexts/LanguageContext';
import { useEffect, useState, useCallback, useRef } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { MessageCircle, Plus, Paperclip, Flag, ExternalLink, FileText } from 'lucide-react';
import { toast } from 'sonner';
import Header from '@/components/Header';
import PanelBackground from '@/components/PanelBackground';
import ChatContactDialog from '@/components/ChatContactDialog';
import VoiceMessageButton from '@/components/VoiceMessageButton';
import PrivateAudio from '@/components/PrivateAudio';
import ConversationOrderNote from '@/components/ConversationOrderNote';
import ArrivalPanel from '@/components/ArrivalPanel';
import ConversationImage from '@/components/ConversationImage';
import ConversationHelp from '@/components/ConversationHelp';
import BrandLogo from '@/components/BrandLogo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Conversation, ConversationContent, ConversationScrollButton } from '@/components/ai-elements/conversation';
import { Message, MessageContent } from '@/components/ai-elements/message';
import { PromptInput, PromptInputTextarea, PromptInputFooter, PromptInputSubmit } from '@/components/ai-elements/prompt-input';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { conversationNotice, kindLabels, openConversation, validateConversationFile } from '@/lib/conversations';
import type { Tables } from '@/integrations/supabase/types';

type Room = Tables<'conversations'>;
type Msg = Tables<'conversation_messages'>;
type Attachment = Tables<'conversation_attachments'>;
export default function MessagesPage() {
  const tr = useEnglishCopy();
  const { lang } = useLang();
  const { user, loading } = useAuth();
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [reads, setReads] = useState<Tables<'conversation_members'>[]>([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [category, setCategory] = useState('payment');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const textarea = useRef<HTMLTextAreaElement>(null);
  const identity = useRef(user?.id); identity.current = user?.id;
  const activeRoom = useRef(conversationId);
  activeRoom.current = conversationId;
  const sendLock = useRef(false);
  const room = rooms.find(item => item.id === conversationId);
  const loadRooms = useCallback(async () => {
    if (!user) return;
    const owner = user.id;
    const { data, error } = await supabase.from('conversations').select('*').neq('kind', 'ai').order('updated_at', { ascending: false });
    if (identity.current !== owner) return;
    if (error) { setError(tr("Não foi possível carregar as conversas.")); setRooms([]); } else setRooms(data || []);
    const membership = await supabase.from('conversation_members').select('*').eq('user_id', user.id);
    if (identity.current !== owner) return;
    if (membership.error) setError(tr('Não foi possível confirmar a leitura.')); else setReads(membership.data || []);
  }, [user, tr]);
  const loadMessages = useCallback(async () => {
    if (!conversationId || !user) return;
    const owner = user.id;
    const [msg, files, members] = await Promise.all([
      supabase.from('conversation_messages').select('*').eq('conversation_id', conversationId).order('created_at', { ascending: false }).limit(500),
      supabase.from('conversation_attachments').select('*').eq('conversation_id', conversationId).order('created_at'),
      supabase.from('conversation_members').select('*').eq('conversation_id', conversationId),
    ]);
    if (activeRoom.current !== conversationId || identity.current !== owner) return;
    if (msg.error || files.error || members.error) { setMessages([]); setAttachments([]); return setError(tr("Conversa indisponível ou sem autorização.")); }
    setMessages((msg.data || []).reverse()); setAttachments(files.data || []);
    const marked = await supabase.rpc('mark_conversation_read', { _id: conversationId });
    if (activeRoom.current !== conversationId || identity.current !== owner) return;
    if (marked.error) setError(tr("Não foi possível confirmar a leitura."));
    setReads(previous => [...previous.filter(member => member.conversation_id !== conversationId), ...(members.data || [])]);
  }, [conversationId, user, tr]);
  useEffect(() => { if (!loading && !user) navigate('/auth'); }, [user, loading, navigate]);
  useEffect(() => { setRooms([]); setReads([]); loadRooms(); }, [loadRooms]);
  useEffect(() => { if (!sending) textarea.current?.focus(); }, [conversationId, sending]);
  useEffect(() => {
    setMessages([]); setAttachments([]); setError(''); setText(''); setFile(null); loadMessages();
    if (!user) return;
    const channel = supabase.channel(`inbox-${user.id}-${crypto.randomUUID()}`).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'conversation_messages', ...(conversationId ? { filter: `conversation_id=eq.${conversationId}` } : {}) }, () => { loadMessages(); loadRooms(); }).subscribe();
    const timer = window.setInterval(() => { loadRooms(); loadMessages(); }, 15000);
    return () => { supabase.removeChannel(channel); clearInterval(timer); };
  }, [conversationId, user, loadMessages, loadRooms]);

  async function send() {
    if (!user || !room || sendLock.current || (!text.trim() && !file)) return;
    sendLock.current = true;
    setSending(true); setError('');
    let path: string | null = null;
    const destination = room.id;
    try {
      if (file) {
        if (!validateConversationFile(file)) throw new Error(tr("Use imagem, PDF ou áudio até 10 MB."));
        path = `${room.id}/${user.id}/${crypto.randomUUID()}.${file.type === 'application/pdf' ? 'pdf' : file.type.split('/')[1]}`;
        const upload = await supabase.storage.from('conversation-files').upload(path, file, { contentType: file.type, upsert: false });
        if (upload.error) throw new Error(tr("O ficheiro não foi enviado. A mensagem permanece por enviar."));
      }
      const result = await supabase.rpc('send_conversation_message', { _conversation_id: destination, _message_id: crypto.randomUUID(), _body: text.trim() || tr(file?.type.startsWith('audio/') ? 'Mensagem de voz' : 'Comprovativo partilhado'), _attachment: file && path ? { path, file_name: file.name.slice(0, 200), mime_type: file.type, byte_size: file.size, category } : null });
      if (result.error) {
        if (path) await supabase.storage.from('conversation-files').remove([path]);
        throw new Error(tr("Mensagem e comprovativo não enviados. Verifique a ligação e tente novamente."));
      }
      if (result.data) {
        // The message is already committed; an email failure must never retry it.
        void supabase.functions.invoke('chat-message-notify', { body: { messageId: result.data } })
          .then(({ error }) => { if (error) console.warn('Aviso por email indisponível; mensagem guardada.'); })
          .catch(() => console.warn('Aviso por email indisponível; mensagem guardada.'));
      }
      if (activeRoom.current === destination) { setText(''); setFile(null); await loadMessages(); }
      await loadRooms();
    } catch (failure) { if (activeRoom.current === destination) setError(failure instanceof Error ? failure.message : 'Não foi possível enviar.'); }
    finally { sendLock.current = false; setSending(false); }
  }
  async function openFile(attachment: Attachment) {
    const { data, error } = await supabase.storage.from('conversation-files').createSignedUrl(attachment.path, 300);
    if (error || !data) return toast.error(tr("Não foi possível abrir este comprovativo."));
    window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
  }
  if (!user) return null;
  const paths: Record<string, string> = { shopper: '/conta', market: '/mercado', shipment: '/conta', pickup: '/desk', support: '/conta', business: '/empresas', proposal: '/mercado' };
  return <div className="relative isolate min-h-screen"><PanelBackground variant="account" /><Header />
    <main className="container mx-auto px-4 py-5 max-w-6xl">
      <div className="flex flex-wrap justify-between gap-3 items-center mb-4"><h1 className="text-2xl font-display font-bold flex gap-2 items-center"><MessageCircle className="text-primary" />{tr("Mensagens")}</h1><div className="flex flex-wrap gap-2"><ChatContactDialog /><Button asChild variant="outline"><Link to="/ia">{tr("IA AfriGlobal")}</Link></Button><Button onClick={async () => { try { navigate(`/mensagens/${await openConversation('support', null, 'Apoio AfriGlobal')}`); await loadRooms(); } catch { toast.error(tr("Não foi possível iniciar a conversa.")); } }}><Plus />{tr("Apoio")}</Button></div></div>
      <p className="text-xs text-muted-foreground border-l-2 border-secondary pl-3 mb-4">{tr(conversationNotice)}</p>
      <div className="grid md:grid-cols-[280px_minmax(0,1fr)] border border-border bg-card/95 rounded-lg overflow-hidden min-h-[600px]">
        <aside className="border-b md:border-b-0 md:border-r border-border p-3 space-y-3 bg-muted/30">
          <Input aria-label={tr("Pesquisar conversas")} placeholder={tr("Pesquisar conversas")} value={search} onChange={event => setSearch(event.target.value)} />
          <Select value={filter} onValueChange={setFilter}><SelectTrigger aria-label={tr("Filtrar serviço")}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">{tr("Todos os serviços")}</SelectItem>{Object.entries(kindLabels).filter(([kind]) => kind !== 'ai').map(([kind, label]) => <SelectItem key={kind} value={kind}>{tr(label)}</SelectItem>)}</SelectContent></Select>
          <nav className="max-h-56 md:max-h-[600px] overflow-y-auto space-y-1">{rooms.filter(item => (filter === 'all' || item.kind === filter) && `${item.title} ${item.order_number || ''}`.toLowerCase().includes(search.toLowerCase())).map(item => {
            const member = reads.find(read => read.user_id === user.id && read.conversation_id === item.id);
            const unread = Boolean(member && new Date(item.updated_at) > new Date(member.last_read_at));
            return <Button key={item.id} asChild variant={item.id === conversationId ? 'secondary' : 'ghost'} className="w-full h-auto py-3 justify-start whitespace-normal"><Link to={`/mensagens/${item.id}`}><span className="text-left min-w-0"><span className="block font-semibold break-words">{item.title}{unread && <span className="text-xs ml-2">●</span>}</span><span className="block text-xs opacity-80">{item.order_number && `${item.order_number} · `}{tr(kindLabels[item.kind])}</span></span></Link></Button>;
          })}{rooms.length === 0 && <p className="text-sm text-muted-foreground py-5">{tr("Ainda não tem conversas. Abra uma conversa num pedido ou contacte o apoio.")}</p>}</nav>
        </aside>
        <section className="min-w-0 flex flex-col">
          {room ? <>
            <header className="p-4 border-b border-border flex flex-wrap justify-between gap-2"><div><h2 className="font-bold break-words">{room.title}</h2><p className="text-xs text-muted-foreground">{tr(kindLabels[room.kind])} · {tr("Histórico privado")}</p></div><div className="flex shrink-0 gap-1"><ConversationOrderNote key={room.id} room={room} onAttach={next => { setFile(next); setCategory("invoice"); textarea.current?.focus(); }} /><ArrivalPanel key={`arrival-${room.id}`} room={room} userId={user.id} onChanged={() => { void loadMessages(); }} /><Button asChild size="icon" variant="ghost" title={tr("Abrir pedido")}><Link to={paths[room.kind] || '/conta'}><ExternalLink /></Link></Button><Button size="icon" variant="ghost" title={tr("Denunciar e solicitar apoio")} onClick={async () => { const reason = window.prompt(tr("Descreva o problema para a equipa (mínimo 3 caracteres):")); if (!reason || reason.trim().length < 3) return; const result = await supabase.from('conversation_reports').insert({ conversation_id: room.id, reporter_id: user.id, reason: reason.slice(0, 2000) }); if (result.error) toast.error(tr("Não foi possível denunciar.")); else toast.success(tr("Pedido de intervenção registado.")); }}><Flag /></Button></div></header>
            <Conversation className="h-[420px] flex-none"><ConversationContent>
              {messages.length === 0 && <div className="py-14 text-center text-muted-foreground"><BrandLogo variant="icon" /><p className="mt-3 text-sm">{tr("Conversa aberta. Partilhe aqui acordos e comprovativos.")}</p></div>}
              {messages.map(msg => <Message key={msg.id} from={msg.sender_id === user.id ? 'user' : 'assistant'}><MessageContent><p className="whitespace-pre-wrap break-words">{msg.body}</p>{attachments.filter(item => item.message_id === msg.id).map(item => item.mime_type.startsWith("audio/") ? <PrivateAudio key={item.id} path={item.path} /> : item.mime_type.startsWith('image/') ? <ConversationImage key={item.id} attachment={item} onUseSummary={summary => { setText(current => `${current}${current ? '\n\n' : ''}${summary}`.slice(0, 6000)); textarea.current?.focus(); }} /> : <Button key={item.id} variant="outline" size="sm" className="whitespace-normal h-auto text-foreground bg-background justify-start" onClick={() => openFile(item)}><FileText /><span className="break-all text-left">{item.file_name}<small className="block">{item.category === 'payment' ? tr('Comprovativo — não confirma pagamento') : tr(item.category === 'invoice' ? 'Fatura' : item.category === 'product' ? 'Produto' : 'Outro')}</small></span></Button>)}</MessageContent><p className="text-[10px] text-muted-foreground">{new Date(msg.created_at).toLocaleString(lang === 'en' ? 'en-GB' : 'pt-MZ', { timeZone: 'Africa/Maputo' })} · {msg.sender_id === user.id ? (reads.some(read => read.user_id !== user.id && read.conversation_id === msg.conversation_id && new Date(read.last_read_at) >= new Date(msg.created_at)) ? tr('Lida') : tr('Enviada')) : tr('Participante')}</p></Message>)}
            </ConversationContent><ConversationScrollButton /></Conversation>
            <div className="p-3 border-t border-border space-y-2">
              <ConversationHelp key={`${room.id}-${user.id}`} conversationId={room.id} onUse={suggestion => { setText(current => `${current}${current ? '\n\n' : ''}${suggestion}`.slice(0, 6000)); textarea.current?.focus(); }} />
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              {file && <p className="text-xs text-muted-foreground">{file.name} <Button variant="ghost" size="sm" onClick={() => setFile(null)}>{tr("Remover")}</Button></p>}
              <PromptInput onSubmit={send}><PromptInputTextarea ref={textarea} aria-label={tr("Mensagem")} placeholder={tr("Escreva a sua mensagem…")} value={text} onChange={event => setText(event.target.value)} maxLength={6000} disabled={sending} autoFocus /><PromptInputFooter className="flex-wrap"><VoiceMessageButton key={room.id} disabled={sending} onRecorded={next => { setFile(next); setCategory("other"); }} /><label className="cursor-pointer p-2" title={tr("Anexar imagem ou PDF")}><Paperclip className="h-4 w-4" /><input aria-label={tr("Anexar comprovativo")} type="file" className="sr-only" disabled={sending} accept="application/pdf,image/jpeg,image/png,image/webp,audio/webm,audio/ogg,audio/mp4,audio/mpeg,audio/wav" onChange={event => { const selected = event.target.files?.[0]; event.target.value = ''; if (selected && !validateConversationFile(selected)) return toast.error(tr("Use imagem, PDF ou áudio até 10 MB.")); setFile(selected || null); }} /></label><Select value={category} onValueChange={setCategory} disabled={sending}><SelectTrigger className="w-32 sm:w-40 h-8 text-xs" aria-label={tr("Tipo de comprovativo")}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="payment">{tr("Pagamento")}</SelectItem><SelectItem value="invoice">{tr("Fatura")}</SelectItem><SelectItem value="product">{tr("Produto")}</SelectItem><SelectItem value="other">{tr("Outro")}</SelectItem></SelectContent></Select><PromptInputSubmit className="ml-auto" aria-label={tr("Enviar mensagem")} status={sending ? 'submitted' : 'ready'} disabled={sending || (!text.trim() && !file)} /></PromptInputFooter></PromptInput>
              <p className="text-[10px] text-muted-foreground">{tr("Imagens/PDF até 10 MB. Não partilhe BI, selfies de verificação ou palavras-passe. Mensagens e comprovativos não podem ser apagados nesta conversa.")}</p>
            </div>
          </> : <div className="p-10 m-auto text-center text-muted-foreground"><MessageCircle className="mx-auto h-10 w-10 mb-3 text-primary" /><p>{tr("Selecione uma conversa")}</p></div>}
        </section>
      </div>
    </main>
  </div>;
}