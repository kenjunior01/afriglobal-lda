import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, RefreshCw, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useLang } from '@/contexts/LanguageContext';
import { formatMaputoDate } from '@/lib/arrival';
import type { Tables, Database } from '@/integrations/supabase/types';

type Order = Database['public']['Functions']['admin_search_orders']['Returns'][number];

export default function AdminConversationReports() {
  const { isAdmin, user } = useAuth();
  const { lang } = useLang();
  const navigate = useNavigate();
  const t = (pt: string, en: string) => lang === 'en' ? en : pt;
  const [reports, setReports] = useState<Tables<'conversation_reports'>[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [arrivals, setArrivals] = useState<Tables<'conversation_arrivals'>[]>([]);
  const [rooms, setRooms] = useState<Tables<'conversations'>[]>([]);
  const [feedback, setFeedback] = useState<Tables<'arrival_feedback'>[]>([]);
  const identity = useRef(user?.id);
  identity.current = user?.id;
  const request = useRef(0);
  const [search, setSearch] = useState('');
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const load = useCallback(async (query = '') => {
    if (!isAdmin) return;
    const owner = identity.current;
    const version = ++request.current;
    setBusy(true); setError('');
    const [r, o, a, c, f] = await Promise.all([
      supabase.from('conversation_reports').select('*').order('created_at', { ascending: false }).limit(100),
      supabase.rpc('admin_search_orders', { _search: query.trim().slice(0, 120) }),
      supabase.from('conversation_arrivals').select('*').is('cancelled_at', null).order('expected_at', { ascending: false }).limit(100),
      supabase.from('conversations').select('*').neq('kind', 'ai').order('updated_at', { ascending: false }).limit(1000),
      supabase.from('arrival_feedback').select('*').order('created_at', { ascending: false }).limit(1000),
    ]);
    if (identity.current !== owner || request.current !== version) return;
    if (r.error || o.error || a.error || c.error || f.error) setError(lang === 'en' ? 'Could not load order oversight.' : 'Não foi possível carregar o acompanhamento das ordens.');
    else { setReports(r.data || []); setOrders(o.data || []); setArrivals(a.data || []); setRooms(c.data || []); setFeedback(f.data || []); }
    setBusy(false);
  }, [isAdmin, lang]);
  useEffect(() => {
    ++request.current;
    setOrders([]); setReports([]); setArrivals([]); setRooms([]); setFeedback([]); setResponses({}); void load();
  }, [load, user?.id]);
  async function review(id: string, status: 'reviewing' | 'resolved') {
    setBusy(true);
    const result = await supabase.rpc('admin_review_conversation_report', { _id: id, _status: status, _response: responses[id] || '' });
    if (result.error) { toast.error(t('Não foi possível guardar a intervenção.', 'Could not save the review.')); setBusy(false); }
    else { toast.success(t('Resposta registada na conversa.', 'Response recorded in conversation.')); await load(search); }
  }
  if (!isAdmin) return null;
  return <section className="space-y-6">
    <div className="flex justify-between gap-3 items-center"><h2 className="font-display text-xl font-bold">{t('Ordens e intervenção', 'Orders and intervention')}</h2><Button size="icon" variant="outline" title={t('Atualizar', 'Refresh')} disabled={busy} onClick={() => load(search)}><RefreshCw /></Button></div>
    <form className="flex gap-2" onSubmit={event => { event.preventDefault(); void load(search); }}><Input maxLength={120} aria-label={t('Pesquisar ordens', 'Search orders')} placeholder={t('Número da ordem ou assunto', 'Order number or subject')} value={search} onChange={event => setSearch(event.target.value)} /><Button size="icon" disabled={busy} aria-label={t('Pesquisar', 'Search')}><Search /></Button></form>
    {error && <p role="alert" className="text-destructive">{error}</p>}
    {!error && <div className="space-y-2">{orders.map(order => <div key={order.order_id} className="flex flex-wrap gap-3 justify-between border-b border-border py-3"><div className="min-w-0"><p className="font-mono text-sm">{order.order_number}</p><p className="break-words text-sm">{order.title}</p><p className="text-xs text-muted-foreground">{order.kind} · {order.status}</p></div>{!order.conversation_id && ['shopper','market','pickup','shipment'].includes(order.kind) && <Button variant="outline" disabled={busy} onClick={async () => { const result = await supabase.rpc('admin_open_order', { _kind: order.kind, _id: order.order_id }); if (result.error || !result.data) toast.error(t('Não foi possível abrir a ordem.', 'Could not open order.')); else navigate(`/mensagens/${result.data}`); }}>{t('Abrir ordem', 'Open order')}</Button>}{order.conversation_id && <Button asChild variant="outline"><Link to={`/mensagens/${order.conversation_id}`}>{t('Abrir ordem', 'Open order')}</Link></Button>}</div>)}{orders.length === 0 && <p className="text-muted-foreground text-sm">{t('Sem ordens encontradas.', 'No orders found.')}</p>}</div>}
    <h3 className="font-semibold">{t('Previsões do shopper/vendedor', 'Shopper/seller estimates')}</h3>
    {arrivals.map(arrival => <div key={arrival.id} className="flex flex-wrap gap-3 justify-between border-b border-border py-3"><div className="text-sm min-w-0"><p className="font-mono">{rooms.find(room => room.id === arrival.conversation_id)?.order_number || arrival.conversation_id}</p><p>{formatMaputoDate(arrival.expected_at, lang)} · UTC+2</p><p className="break-words whitespace-pre-wrap">{arrival.note}</p><p className="text-xs text-muted-foreground">{feedback.some(item => item.arrival_id === arrival.id) ? t('Feedback recebido', 'Feedback received') : arrival.followup_at ? t('Sem confirmação após 24 horas', 'No confirmation after 24 hours') : arrival.feedback_requested_at ? t('Feedback solicitado', 'Feedback requested') : arrival.buyer_reminded_at ? t('Comprador avisado', 'Buyer reminded') : t('Lembrete agendado', 'Reminder scheduled')}</p></div><Button asChild variant="outline"><Link to={`/mensagens/${arrival.conversation_id}`}>{t('Ver conversa e feedback', 'View conversation and feedback')}</Link></Button></div>)}
    <h3 className="font-semibold">{t('Reclamações e revisão', 'Complaints and review')}</h3>
    {!error && reports.length === 0 && <p className="text-sm text-muted-foreground">{t('Sem denúncias registadas.', 'No reports recorded.')}</p>}
    {reports.map(report => <div key={report.id} className="border-b border-border py-4 space-y-3"><div className="flex flex-wrap justify-between gap-3"><div className="min-w-0"><p className="font-mono text-sm">{rooms.find(room => room.id === report.conversation_id)?.order_number || report.conversation_id}</p><p className="text-sm whitespace-pre-wrap break-words">{report.reason}</p><p className="text-xs text-muted-foreground">{formatMaputoDate(report.created_at, lang)} · {report.status === 'resolved' ? t('Resolvida', 'Resolved') : report.status === 'reviewing' ? t('Em análise', 'Under review') : t('Aberta', 'Open')}</p></div><Button asChild variant="outline"><Link to={`/mensagens/${report.conversation_id}`}>{t('Abrir conversa', 'Open conversation')}</Link></Button></div>{report.resolution && <p className="text-sm whitespace-pre-wrap break-words">{report.resolution}</p>}{report.status !== 'resolved' && <><Textarea aria-label={t('Resposta administrativa', 'Administrative response')} maxLength={2000} value={responses[report.id] || ''} onChange={event => setResponses(current => ({ ...current, [report.id]: event.target.value }))} placeholder={t('Resposta para os participantes', 'Response for participants')} /><div className="flex flex-wrap gap-2"><Button variant="outline" disabled={busy || (responses[report.id] || '').trim().length < 3} onClick={() => review(report.id, 'reviewing')}>{t('Registar análise', 'Record review')}</Button><Button disabled={busy || (responses[report.id] || '').trim().length < 3} onClick={() => review(report.id, 'resolved')}><CheckCircle2 />{t('Resolver e comunicar', 'Resolve and notify')}</Button></div></>}</div>)}
  </section>;
}