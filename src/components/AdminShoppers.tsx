import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { BadgeCheck, Plane } from 'lucide-react';
import { orderStatusLabel } from '@/data/shopperStatus';
import type { Tables } from '@/integrations/supabase/types';

type Report = Tables<'shopper_reports'>;
type Shopper = Tables<'shoppers'>; type Order = Tables<'shopper_orders'>;
const hubNext: Record<string, [string, string]> = { handed_to_hub: ['at_hub', 'Inspecionado'], at_hub: ['out_for_delivery', 'Saiu para entrega'], out_for_delivery: ['delivered', 'Entregue'] };

const AdminShoppers = () => {
  const [shoppers, setShoppers] = useState<Shopper[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [weights, setWeights] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<Record<string, File[]>>({});
  const [busy, setBusy] = useState<string | null>(null);

  const load = async () => {
    const [{ data: s }, { data: o }] = await Promise.all([
      supabase.from('shoppers').select('*').order('created_at', { ascending: false }),
      supabase.from('shopper_orders').select('*').in('status', ['handed_to_hub', 'at_hub', 'out_for_delivery']).order('updated_at'),
    ]);
    setShoppers(s || []); setOrders(o || []);
    const { data: rp } = await supabase.from('shopper_reports').select('*').eq('status', 'open').order('created_at', { ascending: false });
    setReports(rp || []);
  };
  useEffect(() => { load(); }, []);

  const setShopper = async (id: string, status: string) => { await supabase.from('shoppers').update({ status }).eq('id', id); load(); };
  const advance = async (o: Order) => {
    const [status] = hubNext[o.status];
    let extra: Partial<Order> = {};
    if (status === 'at_hub') {
      const w = Number(weights[o.id]);
      const fs = files[o.id] || [];
      if (!notes[o.id]?.trim()) return toast.error('Escreva a nota de inspeção');
      if (!(w > 0)) return toast.error('Indique o peso medido');
      if (fs.length === 0) return toast.error('Adicione pelo menos uma foto');
      setBusy(o.id);
      const paths: string[] = [];
      for (const f of fs) {
        const path = `${o.id}/${Date.now()}-${f.name.replace(/[^\w.-]/g, '_')}`;
        const { error } = await supabase.storage.from('inspection-photos').upload(path, f);
        if (error) { setBusy(null); return toast.error('Falha ao enviar foto: ' + error.message); }
        paths.push(path);
      }
      extra = { inspection_note: notes[o.id], inspection_weight_kg: w, inspection_photos: paths, inspected_at: new Date().toISOString() };
    }
    setBusy(o.id);
    const { error } = await supabase.from('shopper_orders').update({ status, ...extra }).eq('id', o.id);
    if (error) { setBusy(null); return toast.error(error.message); }
    const { data: sms } = await supabase.functions.invoke('order-sms', { body: { order_id: o.id } });
    setBusy(null);
    toast.success(sms?.sent ? 'Atualizado e SMS enviado ao cliente' : 'Atualizado (SMS não enviado)');
    load();
  };

  return (
    <Card>
      <CardHeader><CardTitle className="text-base flex items-center gap-2"><Plane className="w-4 h-4" /> Personal shoppers</CardTitle></CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-2">
          {shoppers.length === 0 && <p className="text-sm text-muted-foreground">Sem registos.</p>}
          {shoppers.map((s) => (
            <div key={s.id} className="flex items-center gap-3 text-sm border-b border-border/50 pb-2">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground flex items-center gap-1">{s.display_name} {s.status === 'verified' && <BadgeCheck className="w-4 h-4 text-secondary" />}</p>
                <p className="text-xs text-muted-foreground truncate">{s.phone} · {s.city} · {s.countries} · Doc: {s.id_document || '—'} · NUIT: {s.nuit || '—'}</p>
                <div className="flex gap-2 text-xs">
                  {([['BI', s.id_photo_path], ['Selfie', s.selfie_path]] as const).map(([l, p]) => p ? (
                    <button key={l} className="text-primary underline" onClick={async () => { const { data } = await supabase.storage.from('kyc').createSignedUrl(p, 120); if (data) window.open(data.signedUrl, '_blank'); }}>Ver {l}</button>
                  ) : <span key={l} className="text-muted-foreground">Sem {l}</span>)}
                </div>
              </div>
              <Badge variant="outline">{s.status}</Badge>
              {s.status !== 'verified' && <Button size="sm" onClick={() => setShopper(s.id, 'verified')}>Verificar</Button>}
              {s.status !== 'suspended' && <Button size="sm" variant="outline" onClick={() => setShopper(s.id, 'suspended')}>Suspender</Button>}
            </div>
          ))}
        </div>
        {reports.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-destructive">Denúncias ({reports.length})</p>
            {reports.map((r) => (
              <div key={r.id} className="rounded-xl border border-destructive/40 p-3 text-sm space-y-1">
                <p className="text-foreground">{shoppers.find((x) => x.id === r.shopper_id)?.display_name}: <b>{r.reason}</b></p>
                {r.details && <p className="text-xs text-muted-foreground">{r.details}</p>}
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={async () => { await supabase.from('shopper_reports').update({ status: 'closed' }).eq('id', r.id); load(); }}>Arquivar</Button>
                  <Button size="sm" variant="destructive" onClick={async () => { await setShopper(r.shopper_id, 'suspended'); await supabase.from('shopper_reports').update({ status: 'closed' }).eq('id', r.id); load(); }}>Suspender shopper</Button>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">Compras no armazém</p>
          {orders.length === 0 && <p className="text-xs text-muted-foreground">Nada por tratar.</p>}
          {orders.map((o) => (
            <div key={o.id} className="rounded-xl border border-border p-3 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-foreground">{o.quantity}× {o.item_description} → {o.destination_city}</span><Badge variant="secondary">{orderStatusLabel[o.status]}</Badge></div>
              <p className="text-xs text-muted-foreground">{o.customer_name} · {o.customer_phone}</p>
              {o.status === 'handed_to_hub' && (
                <div className="space-y-2">
                  <Input placeholder="Nota de inspeção (estado, conformidade)" value={notes[o.id] || ''} onChange={(e) => setNotes({ ...notes, [o.id]: e.target.value })} />
                  <Input type="number" step="0.01" min="0" placeholder="Peso medido (kg)" value={weights[o.id] || ''} onChange={(e) => setWeights({ ...weights, [o.id]: e.target.value })} />
                  <Input type="file" accept="image/*" multiple capture="environment" onChange={(e) => setFiles({ ...files, [o.id]: Array.from(e.target.files || []).slice(0, 4) })} />
                  <p className="text-[11px] text-muted-foreground">Até 4 fotos, máx. 5 MB cada.</p>
                </div>
              )}
              <Button size="sm" disabled={busy === o.id} onClick={() => advance(o)}>{busy === o.id ? 'A guardar...' : hubNext[o.status][1]}</Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default AdminShoppers;
