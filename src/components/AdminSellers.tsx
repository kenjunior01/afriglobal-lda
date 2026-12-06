import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Store } from 'lucide-react';
import { sellerKindLabel, marketOrderStatus } from '@/data/market';
import type { Tables } from '@/integrations/supabase/types';

type Seller = Tables<'sellers'>; type MOrder = Tables<'market_orders'>;
const next: Record<string, [string, string]> = { handed_to_afriglobal: ['in_transit', 'Em viagem'], in_transit: ['delivered', 'Entregue'] };

const AdminSellers = () => {
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [orders, setOrders] = useState<MOrder[]>([]);
  const load = async () => {
    const [{ data: s }, { data: o }] = await Promise.all([
      supabase.from('sellers').select('*').order('created_at', { ascending: false }),
      supabase.from('market_orders').select('*').in('status', ['handed_to_afriglobal', 'in_transit']).order('updated_at'),
    ]);
    setSellers(s || []); setOrders(o || []);
  };
  useEffect(() => { load(); }, []);
  const view = async (p: string) => { const { data } = await supabase.storage.from('kyc').createSignedUrl(p, 120); if (data) window.open(data.signedUrl, '_blank'); };
  const setStatus = async (id: string, status: string) => { const { error } = await supabase.from('sellers').update({ status }).eq('id', id); if (error) toast.error(error.message); load(); };

  return (
    <Card>
      <CardHeader><CardTitle className="text-base flex items-center gap-2"><Store className="w-4 h-4" /> Mercado Nacional — vendedores</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        {sellers.length === 0 && <p className="text-sm text-muted-foreground">Sem registos.</p>}
        {sellers.map((s) => (
          <div key={s.id} className="flex items-center gap-3 text-sm border-b border-border/50 pb-2">
            <div className="flex-1 min-w-0">
              <p className="font-medium text-foreground">{s.display_name} <span className="text-xs text-muted-foreground">({sellerKindLabel[s.kind]})</span></p>
              <p className="text-xs text-muted-foreground truncate">{s.phone} · {s.province}{s.district ? `, ${s.district}` : ''} · NUIT {s.nuit || '—'} · BI {s.id_document || '—'} · GPS {s.gps_province || '—'}</p>
              <div className="flex gap-2 text-xs">
                {([['BI', s.id_photo_path], ['Selfie', s.selfie_path], ['Alvará', s.license_path]] as const).map(([l, p]) => p && <button key={l} className="text-primary underline" onClick={() => view(p)}>Ver {l}</button>)}
              </div>
            </div>
            <Badge variant="outline">{s.status}</Badge>
            {s.status !== 'verified' && <Button size="sm" onClick={() => setStatus(s.id, 'verified')}>Verificar</Button>}
            {s.status !== 'suspended' && <Button size="sm" variant="outline" onClick={() => setStatus(s.id, 'suspended')}>Suspender</Button>}
          </div>
        ))}
        <p className="text-sm font-medium text-foreground">Encomendas entre províncias em transporte</p>
        {orders.length === 0 && <p className="text-xs text-muted-foreground">Nada por tratar.</p>}
        {orders.map((o) => (
          <div key={o.id} className="flex items-center justify-between rounded-xl border border-border p-3 text-sm">
            <span className="text-foreground">{o.quantity} → {o.destination_city}, {o.destination_province} · {o.buyer_name} {o.buyer_phone}</span>
            <div className="flex items-center gap-2"><Badge variant="secondary">{marketOrderStatus[o.status]}</Badge>
              <Button size="sm" onClick={async () => { await supabase.from('market_orders').update({ status: next[o.status][0] }).eq('id', o.id); load(); }}>{next[o.status][1]}</Button></div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default AdminSellers;
