import { useEffect, useState } from 'react';
import { FileText, Download, Send } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useEnglishCopy } from '@/lib/english-copy';
import { useLang } from '@/contexts/LanguageContext';
import { orderStatusLabel } from '@/data/shopperStatus';
import { marketOrderStatus } from '@/data/market';
import { statusText } from '@/contexts/LanguageContext';
import { orderNotePdf, type OrderNote } from '@/lib/order-note';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import type { Tables } from '@/integrations/supabase/types';

export default function ConversationOrderNote({ room, onAttach }: { room: Tables<'conversations'>; onAttach: (file: File) => void }) {
  const tr = useEnglishCopy();
  const { lang } = useLang();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState<OrderNote | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let alive = true;
    setNote(null); setFailed(false);
    if (!open) return;
    (async () => {
      const fields: [string, string][] = [];
      let reference = room.reference_id || room.id;
      const add = (label: string, value: unknown) => {
        let display = value == null || value === '' ? tr('A confirmar') : String(value);
        if (label === 'Estado') display = lang === 'en' ? tr(display) : orderStatusLabel[display] || marketOrderStatus[display] || statusText.pt[display] || (display === 'novo' ? 'Novo' : display);
        fields.push([tr(label), display]);
      };
      add('Assunto', room.title);
      if (room.kind === 'business') {
        const { data, error } = await supabase.from('business_leads').select('*').eq('conversation_id', room.id).maybeSingle();
        if (error || !data) throw new Error();
        reference = data.id; add('Empresa', data.company_name); add('Cliente', data.contact_name); add('Volume mensal', data.monthly_volume); add('Rotas principais', data.routes); add('Estado', data.status); add('Observações', data.message);
      } else if (room.reference_id && room.kind === 'shopper') {
        const { data, error } = await supabase.from('shopper_orders').select('*').eq('id', room.reference_id).maybeSingle();
        if (error || !data) throw new Error();
        add('Cliente', data.customer_name); add('Produto', data.item_description); add('Quantidade', data.quantity); add('Destino', data.destination_city); add('Orçamento (MZN)', data.budget_mzn); add('Peso (kg)', data.kg_requested); add('Estado', tr(data.status));
      } else if (room.reference_id && room.kind === 'market') {
        const { data, error } = await supabase.from('market_orders').select('*').eq('id', room.reference_id).maybeSingle();
        if (error || !data) throw new Error();
        add('Cliente', data.buyer_name); add('Quantidade', data.quantity); add('Destino', `${data.destination_city}, ${data.destination_province}`); add('Subtotal (MZN)', Number(data.quantity) * Number(data.unit_price_mzn)); add('Estado', tr(data.status)); add('Observações', data.note);
      } else if (room.reference_id && room.kind === 'pickup') {
        const { data, error } = await supabase.from('pickup_requests').select('*').eq('id', room.reference_id).maybeSingle();
        if (error || !data) throw new Error();
        reference = data.tracking_code; add('Cliente', data.contact_name); add('Mercadoria', data.description); add('Quantidade', data.quantity); add('Origem', data.origin); add('Destino', data.destination); add('Peso (kg)', data.weight_kg); add('Estimativa (MZN)', data.estimate_mzn); add('Preço final (MZN)', data.final_price_mzn); add('Estado', tr(data.status));
      } else if (room.reference_id && room.kind === 'shipment') {
        const { data, error } = await supabase.from('shipments').select('*').eq('id', room.reference_id).maybeSingle();
        if (error || !data) throw new Error();
        reference = data.tracking_code; add('Cliente', data.sender_name); add('Destinatário', data.receiver_name); add('Origem', data.origin); add('Destino', data.destination); add('Mercadoria', data.cargo_type); add('Peso (kg)', data.weight); add('Estado', tr(data.status));
      } else if (room.kind === 'proposal') {
        const party = await supabase.from('chat_party_rooms').select('request_id').eq('conversation_id', room.id).maybeSingle();
        if (party.error || !party.data?.request_id) throw new Error();
        const { data, error } = await supabase.from('market_requests').select('*').eq('id', party.data.request_id).maybeSingle();
        if (error || !data) throw new Error();
        reference = data.id; add('Produto', data.title); add('Quantidade', data.quantity); add('Destino', data.to_province); add('Orçamento (MZN)', data.budget_mzn); add('Observações', data.details);
      }
      reference = room.order_number || reference;
      add('Referência do pedido', room.reference_id || room.id);
      add('Data de emissão', new Date().toLocaleString(lang === 'en' ? 'en-GB' : 'pt-MZ', { timeZone: 'Africa/Maputo' }) + ' · UTC+2');
      if (alive) setNote({ reference, title: tr('Nota de encomenda'), fields, disclaimer: tr('Resumo do pedido. Não é fatura fiscal, recibo nem confirmação de pagamento ou aceitação. Frete e valores finais sujeitos a confirmação.'), locale: lang === 'en' ? 'en' : 'pt' });
    })().catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; };
  }, [open, room.id, room.kind, room.reference_id, room.order_number, room.title, lang, tr]);
  if (!['business', 'shopper', 'market', 'pickup', 'shipment', 'proposal'].includes(room.kind)) return null;
  async function prepare(attach: boolean) {
    if (!note) return;
    setBusy(true);
    try {
      const file = await orderNotePdf(note);
      if (attach) { onAttach(file); setOpen(false); }
      else { const url = URL.createObjectURL(file); const link = document.createElement('a'); link.href = url; link.download = file.name; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
    } catch { toast.error(tr('Não foi possível preparar a nota.')); } finally { setBusy(false); }
  }
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button variant="ghost" size="icon" title={tr('Nota de encomenda')} aria-label={tr('Nota de encomenda')}><FileText /></Button></DialogTrigger><DialogContent className="max-h-[85dvh] overflow-y-auto"><DialogHeader><DialogTitle>{tr('Nota de encomenda')}</DialogTitle></DialogHeader>
    {failed ? <p role="alert" className="text-destructive text-sm">{tr('Pedido indisponível ou sem acesso.')}</p> : !note ? <p role="status">{tr('A carregar…')}</p> : <><p className="font-mono text-xs break-all">{note.reference}</p><dl className="space-y-3">{note.fields.map(([label, value], index) => <div key={index} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-3 text-sm border-b border-border pb-2"><dt className="text-muted-foreground">{label}</dt><dd className="break-words">{value}</dd></div>)}</dl><p className="text-xs text-muted-foreground">{note.disclaimer}</p><div className="flex flex-wrap gap-2"><Button disabled={busy} onClick={() => prepare(false)}><Download />PDF</Button><Button variant="outline" disabled={busy} onClick={() => prepare(true)}><Send />{tr('Anexar à conversa')}</Button></div></>}
  </DialogContent></Dialog>;
}