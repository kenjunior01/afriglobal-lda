import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CalendarClock, CheckCircle2, Sparkles, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';
import { useEnglishCopy } from '@/lib/english-copy';
import { useLang } from '@/contexts/LanguageContext';
import { arrivalPhase, formatMaputoDate, isoToMaputoInput, maputoInputToIso } from '@/lib/arrival';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';

type Arrival = Tables<'conversation_arrivals'>;
type Feedback = Tables<'arrival_feedback'>;
type Parties = { buyerId: string; providerId: string };

export default function ArrivalPanel({ room, userId, onChanged }: { room: Tables<'conversations'>; userId: string; onChanged: () => void }) {
  const tr = useEnglishCopy();
  const { lang } = useLang();
  const [open, setOpen] = useState(false);
  const [arrivals, setArrivals] = useState<Arrival[]>([]);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [parties, setParties] = useState<Parties | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [instructions, setInstructions] = useState('');
  const [expected, setExpected] = useState('');
  const [note, setNote] = useState('');
  const [delivered, setDelivered] = useState('yes');
  const [condition, setCondition] = useState('good');
  const [rating, setRating] = useState('');
  const [comment, setComment] = useState('');

  const load = useCallback(async () => {
    if (!open) return;
    setError('');
    const arrivalResult = await supabase.from('conversation_arrivals').select('*').eq('conversation_id', room.id).order('expected_at', { ascending: false });
    if (arrivalResult.error) return setError(tr('Não foi possível carregar a previsão de chegada.'));
    const rows = arrivalResult.data || [];
    setArrivals(rows);
    if (rows.length) {
      const result = await supabase.from('arrival_feedback').select('*').in('arrival_id', rows.map(item => item.id));
      if (result.error) return setError(tr('Não foi possível carregar o feedback.'));
      setFeedback(result.data || []);
    } else setFeedback([]);
    if (room.kind === 'shopper' && room.reference_id) {
      const order = await supabase.from('shopper_orders').select('customer_user_id,shopper_id').eq('id', room.reference_id).maybeSingle();
      if (order.error || !order.data) return setError(tr('Encomenda indisponível ou sem acesso.'));
      const shopper = await supabase.from('shoppers').select('user_id').eq('id', order.data.shopper_id).maybeSingle();
      if (shopper.error || !shopper.data) return setError(tr('Shopper indisponível.'));
      setParties({ buyerId: order.data.customer_user_id, providerId: shopper.data.user_id });
    } else if (room.kind === 'market' && room.reference_id) {
      const order = await supabase.from('market_orders').select('buyer_user_id,seller_id').eq('id', room.reference_id).maybeSingle();
      if (order.error || !order.data) return setError(tr('Encomenda indisponível ou sem acesso.'));
      const seller = await supabase.from('sellers').select('user_id').eq('id', order.data.seller_id).maybeSingle();
      if (seller.error || !seller.data) return setError(tr('Vendedor indisponível.'));
      setParties({ buyerId: order.data.buyer_user_id, providerId: seller.data.user_id });
    }
  }, [open, room.id, room.kind, room.reference_id, tr]);

  useEffect(() => { setParties(null); setArrivals([]); setFeedback([]); void load(); }, [load]);
  if (!['shopper', 'market'].includes(room.kind)) return null;
  const active = arrivals.find(item => !item.cancelled_at) || null;
  const activeFeedback = active ? feedback.find(item => item.arrival_id === active.id) : undefined;
  const isProvider = parties?.providerId === userId;
  const isBuyer = parties?.buyerId === userId;
  const phase = active ? arrivalPhase(active.expected_at, active.cancelled_at, Boolean(activeFeedback)) : 'unknown';

  async function interpret() {
    if (!instructions.trim()) return;
    setBusy('ai'); setError('');
    try {
      const { data, error } = await supabase.functions.invoke('conversation-ai', { body: { action: 'arrival', conversationId: room.id, text: instructions.trim(), language: lang } });
      if (error || !data?.arrival) throw new Error();
      setExpected(isoToMaputoInput(data.arrival.expectedAt));
      setNote(data.arrival.note || '');
      toast.success(tr('Revise a data e confirme antes de guardar.'));
    } catch { setError(tr('Não foi possível interpretar a previsão. Preencha a data manualmente.')); }
    finally { setBusy(''); }
  }

  async function saveArrival() {
    if (!expected) return setError(tr('Escolha a data e hora previstas.'));
    setBusy('save'); setError('');
    try {
      const { error } = await supabase.rpc('schedule_conversation_arrival', { _conversation_id: room.id, _expected_at: maputoInputToIso(expected), _note: note.trim() });
      if (error) throw error;
      setInstructions(''); setExpected(''); setNote('');
      toast.success(tr('Previsão confirmada e partilhada na conversa.'));
      await load(); onChanged();
    } catch { setError(tr('Não foi possível confirmar. Use uma data futura, até 180 dias, e verifique o seu acesso.')); }
    finally { setBusy(''); }
  }

  async function cancelArrival() {
    if (!active) return;
    setBusy('cancel'); setError('');
    const { error } = await supabase.rpc('cancel_conversation_arrival', { _arrival_id: active.id });
    if (error) setError(tr('Não foi possível cancelar a previsão.'));
    else { toast.success(tr('Previsão cancelada e registada na conversa.')); await load(); onChanged(); }
    setBusy('');
  }

  async function sendFeedback() {
    if (!active) return;
    setBusy('feedback'); setError('');
    try {
      const { error } = await supabase.rpc('submit_arrival_feedback', {
        _arrival_id: active.id, _delivered: delivered === 'yes', _condition: condition,
        _rating: rating ? Number(rating) : null, _comment: comment.trim(),
      });
      if (error) throw error;
      toast.success(tr('Feedback enviado ao shopper/vendedor.'));
      setComment(''); await load(); onChanged();
    } catch { setError(tr('Não foi possível guardar o feedback. Verifique as respostas.')); }
    finally { setBusy(''); }
  }

  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger asChild><Button variant="ghost" size="icon" title={tr('Chegada e feedback')} aria-label={tr('Chegada e feedback')}><CalendarClock /></Button></DialogTrigger>
    <DialogContent className="max-h-[88dvh] overflow-y-auto sm:max-w-xl">
      <DialogHeader><DialogTitle>{tr('Chegada e feedback')}</DialogTitle><DialogDescription>{tr('Previsão combinada na conversa; não é GPS nem confirmação automática de entrega.')}</DialogDescription></DialogHeader>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {!active && <p className="text-sm text-muted-foreground">{tr('Ainda não há uma previsão de chegada confirmada.')}</p>}
      {active && <section className="rounded-lg border border-border bg-muted/30 p-4 space-y-3" aria-label={tr('Previsão atual')}>
        <div className="flex items-start gap-3"><CalendarClock className="mt-1 shrink-0 text-primary" /><div><h3 className="font-semibold">{formatMaputoDate(active.expected_at, lang)} · Maputo (UTC+2)</h3>{active.note && <p className="mt-1 whitespace-pre-wrap break-words text-sm">{active.note}</p>}</div></div>
        {phase === 'feedback_due' && !activeFeedback && <p className="flex gap-2 text-sm font-medium text-primary"><AlertCircle className="shrink-0" />{tr('Chegou a hora prevista. O comprador já pode confirmar a receção e o estado.')}</p>}
        {activeFeedback ? <div className="rounded-md border border-border bg-background p-3 text-sm space-y-1"><p className="flex items-center gap-2 font-semibold"><CheckCircle2 className="text-primary" />{tr('Feedback recebido')}</p><p>{activeFeedback.delivered ? tr('Encomenda recebida') : tr('Encomenda não recebida')} · {tr(activeFeedback.condition === 'good' ? 'Bom estado' : activeFeedback.condition === 'damaged' ? 'Com danos' : activeFeedback.condition === 'not_received' ? 'Não recebida' : 'Outro')}</p>{activeFeedback.rating && <p>{tr('Avaliação')}: {activeFeedback.rating}/5</p>}{activeFeedback.comment && <p className="whitespace-pre-wrap break-words">{activeFeedback.comment}</p>}</div> : <p className="text-xs text-muted-foreground">{tr('Aviso ao comprador 30 minutos antes; pedido de feedback na hora prevista. A verificação automática pode atrasar até 15 minutos.')}</p>}
        {isProvider && !activeFeedback && <Button variant="outline" size="sm" disabled={Boolean(busy)} onClick={cancelArrival}><XCircle />{tr('Cancelar previsão')}</Button>}
      </section>}

      {isProvider && <section className="space-y-3 border-t border-border pt-4"><h3 className="font-semibold">{tr('Nova previsão de chegada')}</h3>
        <p className="text-sm text-muted-foreground">{tr('Só o shopper/vendedor define a previsão. A IA interpreta; a confirmação é sua.')}</p>
        <Button variant="outline" disabled={Boolean(busy)} onClick={async () => {
          const result = await supabase.from('conversation_messages').select('body').eq('conversation_id', room.id).eq('sender_id', userId).order('created_at', { ascending: false }).limit(1).maybeSingle();
          if (result.error || !result.data) return setError(tr('Não foi possível obter a última mensagem.'));
          setInstructions(result.data.body.slice(0, 1000));
        }}>{tr('Usar a minha última mensagem')}</Button>
        <Label htmlFor="arrival-instructions">{tr('Escreva como combinou, para a IA preencher')}</Label>
        <Textarea id="arrival-instructions" value={instructions} onChange={event => setInstructions(event.target.value)} maxLength={1000} placeholder={tr('Ex.: entrego amanhã às 14:30 em Maputo, se não houver atraso')} />
        <Button type="button" variant="outline" disabled={busy !== '' || instructions.trim().length < 3} onClick={interpret}><Sparkles />{busy === 'ai' ? tr('A interpretar…') : tr('Interpretar com NVIDIA')}</Button>
        <p className="text-xs text-muted-foreground">{tr('A IA apenas sugere. Revise a data e a nota; nada é guardado sem a sua confirmação.')}</p>
        <div><Label htmlFor="arrival-date">{tr('Data e hora em Maputo (UTC+2)')}</Label><Input id="arrival-date" type="datetime-local" value={expected} min={isoToMaputoInput(new Date(Date.now() + 5 * 60 * 1000).toISOString())} onChange={event => setExpected(event.target.value)} /></div>
        <div><Label htmlFor="arrival-note">{tr('Nota da previsão (opcional)')}</Label><Textarea id="arrival-note" value={note} onChange={event => setNote(event.target.value)} maxLength={500} /></div>
        <Button disabled={busy !== '' || !expected} onClick={saveArrival}>{busy === 'save' ? tr('A confirmar…') : tr('Confirmar e partilhar previsão')}</Button>
      </section>}

      {isBuyer && active && !activeFeedback && <section className="space-y-3 border-t border-border pt-4"><h3 className="font-semibold">{tr('A encomenda chegou? Como estava?')}</h3>
        <p className="text-sm text-muted-foreground">{tr('Confira também o artigo, a quantidade e o conteúdo. Descreva faltas, trocas ou atrasos no comentário; pode anexar fotos na conversa.')}</p>
        <div><Label>{tr('Recebeu a encomenda?')}</Label><Select value={delivered} onValueChange={value => { setDelivered(value); setCondition(value === 'yes' ? 'good' : 'not_received'); }}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="yes">{tr('Sim, recebi')}</SelectItem><SelectItem value="no">{tr('Não recebi')}</SelectItem></SelectContent></Select></div>
        <div><Label>{tr('Estado da encomenda')}</Label><Select value={condition} onValueChange={setCondition}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{delivered === 'yes' ? <><SelectItem value="good">{tr('Bom estado')}</SelectItem><SelectItem value="damaged">{tr('Com danos')}</SelectItem><SelectItem value="other">{tr('Outro')}</SelectItem></> : <SelectItem value="not_received">{tr('Não recebida')}</SelectItem>}</SelectContent></Select></div>
        <div><Label>{tr('Avaliação do atendimento (opcional)')}</Label><Select value={rating} onValueChange={setRating}><SelectTrigger><SelectValue placeholder={tr('Sem avaliação')} /></SelectTrigger><SelectContent>{['1','2','3','4','5'].map(value => <SelectItem key={value} value={value}>{value}/5</SelectItem>)}</SelectContent></Select></div>
        <div><Label htmlFor="arrival-comment">{tr('Comentário para o shopper/vendedor')}</Label><Textarea id="arrival-comment" value={comment} onChange={event => setComment(event.target.value)} maxLength={2000} /></div>
        <Button disabled={busy !== ''} onClick={sendFeedback}>{busy === 'feedback' ? tr('A enviar…') : tr('Enviar feedback na conversa')}</Button>
        <p className="text-xs text-muted-foreground">{tr('O seu relato fica na conversa e é enviado ao shopper/vendedor. Não altera automaticamente o estado da encomenda.')}</p>
      </section>}
    </DialogContent>
  </Dialog>;
}
