import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import type { Tables } from '@/integrations/supabase/types';
import OrderConversationButton from './OrderConversationButton';

const AdminPickups = () => {
  const [rows, setRows] = useState<Tables<'pickup_requests'>[]>([]);
  const [note, setNote] = useState<Record<string, string>>({});
  const [price, setPrice] = useState<Record<string, string>>({});
  const load = () => supabase.from('pickup_requests').select('*').order('created_at', { ascending: false }).limit(50).then(({ data }) => setRows(data ?? []));
  useEffect(() => { load(); }, []);

  const alert = async (id: string, kind: string) => {
    if (kind === 'confirmed' && price[id]) await supabase.from('pickup_requests').update({ final_price_mzn: Number(price[id]) }).eq('id', id);
    const { error } = await supabase.rpc('admin_pickup_alert', { _id: id, _kind: kind, _note: note[id] ?? '' });
    if (error) return toast.error(error.message);
    const { error: waErr } = await supabase.functions.invoke('whatsapp-notify', { body: { pickup_id: id, kind, note: note[id] ?? '' } });
    if (waErr) toast.warning('Aviso guardado na conta do cliente, mas o WhatsApp falhou. Contacte o cliente diretamente.');
    else toast.success('Cliente avisado na conta e por WhatsApp');
    load();
  };

  return (
    <Card><CardHeader><CardTitle>Pedidos de recolha (Desk)</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        {rows.length === 0 && <p className="text-sm text-muted-foreground">Sem pedidos.</p>}
        {rows.map((r) => (
          <div key={r.id} className="border border-border rounded-xl p-3 space-y-2 text-sm">
            <div className="flex justify-between"><span className="font-mono font-bold">{r.tracking_code}</span><span className="text-xs px-2 py-0.5 rounded-full bg-muted">{r.status}</span></div>
            <p>{r.origin} → {r.destination} · {r.description} {r.quantity} · {r.weight_kg} kg · {r.cargo_type}</p>
            <p className="text-muted-foreground">Recolha: {r.pickup_address} {r.pickup_date} · {r.contact_name} {r.contact_phone}</p>
            <p className="text-muted-foreground">Estimativa: {r.estimate_mzn ?? '—'} MZN {r.final_price_mzn ? `· Final: ${r.final_price_mzn} MZN` : ''}</p>
            <div className="flex gap-2"><Input placeholder="Preço final MZN" type="number" value={price[r.id] ?? ''} onChange={(e) => setPrice({ ...price, [r.id]: e.target.value })} />
              <Input placeholder="Nota para o cliente" value={note[r.id] ?? ''} onChange={(e) => setNote({ ...note, [r.id]: e.target.value })} /></div>
            <div className="flex flex-wrap gap-2">
              <OrderConversationButton kind="pickup" reference={r.id} title={r.tracking_code} />
              <Button size="sm" onClick={() => alert(r.id, 'confirmed')}>Confirmar</Button>
              <Button size="sm" variant="outline" onClick={() => alert(r.id, 'docs_missing')}>Doc. em falta</Button>
              <Button size="sm" variant="outline" onClick={() => alert(r.id, 'delay')}>Atraso</Button>
              <Button size="sm" variant="outline" onClick={() => alert(r.id, 'route_change')}>Mudança de rota</Button>
              <Button size="sm" variant="ghost" asChild><Link to={`/recibo/${r.id}`}>Recibo</Link></Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};
export default AdminPickups;
