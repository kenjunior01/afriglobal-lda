import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Plane, Star, Camera, Scale } from 'lucide-react';
import { orderStatusLabel, orderProgress } from '@/data/shopperStatus';
import type { Tables } from '@/integrations/supabase/types';
import OrderConversationButton from './OrderConversationButton';
import TripLocationConfirmation from './TripLocationConfirmation';
import OrderTrackingNotice from './OrderTrackingNotice';

type Order = Tables<'shopper_orders'>;

const MyShopperOrders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviewed, setReviewed] = useState<Set<string>>(new Set());
  const [rev, setRev] = useState<{ id: string; rating: number; comment: string } | null>(null);
  const [photos, setPhotos] = useState<Record<string, string[]>>({});

  const load = async () => {
    if (!user) return;
    const [{ data }, { data: r }] = await Promise.all([
      supabase.from('shopper_orders').select('*').eq('customer_user_id', user.id).order('created_at', { ascending: false }),
      supabase.from('shopper_reviews').select('order_id').eq('customer_user_id', user.id),
    ]);
    setOrders(data || []); setReviewed(new Set((r || []).map((x) => x.order_id)));
    const map: Record<string, string[]> = {};
    await Promise.all((data || []).filter((o) => o.inspection_photos?.length).map(async (o) => {
      const { data: s } = await supabase.storage.from('inspection-photos').createSignedUrls(o.inspection_photos, 3600);
      map[o.id] = (s || []).map((x) => x.signedUrl).filter(Boolean) as string[];
    }));
    setPhotos(map);
  };
  useEffect(() => { load(); }, [user]);

  const sendReview = async (o: Order) => {
    if (!rev || !user) return;
    const { error } = await supabase.from('shopper_reviews').insert({ order_id: o.id, shopper_id: o.shopper_id, customer_user_id: user.id, rating: rev.rating, comment: rev.comment || null });
    if (error) return toast.error('Não foi possível avaliar');
    toast.success('Obrigado pela avaliação'); setRev(null); load();
  };

  if (orders.length === 0) return null;
  return (
    <section className="space-y-3">
      <h2 className="font-semibold text-foreground flex items-center gap-2"><Plane className="w-4 h-4" /> Compras internacionais</h2>
      <OrderTrackingNotice />
      {orders.map((o) => (
        <div key={o.id} className="rounded-2xl bg-card border border-border/60 p-4 space-y-2">
          <div className="flex justify-between gap-2"><p className="text-sm font-medium text-foreground">{o.quantity}× {o.item_description}</p><span className="text-[11px] font-semibold text-primary whitespace-nowrap">{orderStatusLabel[o.status]}</span></div>
          {!['declined', 'cancelled'].includes(o.status) && <Progress value={orderProgress(o.status)} className="h-1.5" />}
          <p className="text-xs text-muted-foreground">Estado da encomenda · <time dateTime={o.updated_at}>{new Date(o.updated_at).toLocaleString('pt-MZ', { timeZone: 'Africa/Maputo' })}</time> · Hora de Maputo</p>
          <TripLocationConfirmation tripId={o.trip_id} />
          <OrderConversationButton kind="shopper" reference={o.id} title={o.item_description} />
          {o.shopper_note && <p className="text-[11px] text-muted-foreground">Shopper: {o.shopper_note}</p>}
          {o.inspection_note && <p className="text-[11px] text-foreground flex gap-1.5"><Camera className="w-3.5 h-3.5 text-secondary flex-shrink-0" />Inspeção Afri Global: {o.inspection_note}</p>}
          {o.inspection_weight_kg != null && <p className="text-[11px] text-foreground flex gap-1.5"><Scale className="w-3.5 h-3.5 text-secondary flex-shrink-0" />Peso medido no armazém: <b>{o.inspection_weight_kg} kg</b>{o.kg_requested ? ` (reservado: ${o.kg_requested} kg)` : ''}</p>}
          {(photos[o.id] || []).length > 0 && (
            <div className="flex gap-2 overflow-x-auto no-scrollbar">
              {photos[o.id].map((u) => <a key={u} href={u} target="_blank" rel="noreferrer"><img src={u} alt="Foto da inspeção" loading="lazy" className="w-16 h-16 rounded-lg object-cover border border-border" /></a>)}
            </div>
          )}
          {['requested', 'accepted'].includes(o.status) && (
            <Button size="sm" variant="outline" className="rounded-full" onClick={async () => { await supabase.from('shopper_orders').update({ status: 'cancelled' }).eq('id', o.id); load(); }}>Cancelar</Button>
          )}
          {o.status === 'delivered' && !reviewed.has(o.id) && (rev?.id === o.id ? (
            <div className="space-y-2">
              <div className="flex gap-1">{[1, 2, 3, 4, 5].map((n) => <button key={n} onClick={() => setRev({ ...rev, rating: n })} aria-label={`${n}`}><Star className={`w-6 h-6 ${n <= rev.rating ? 'fill-accent text-accent' : 'text-muted-foreground'}`} /></button>)}</div>
              <Textarea maxLength={500} placeholder="Comentário (opcional)" value={rev.comment} onChange={(e) => setRev({ ...rev, comment: e.target.value })} />
              <Button size="sm" className="rounded-full" onClick={() => sendReview(o)}>Enviar avaliação</Button>
            </div>
          ) : <Button size="sm" className="rounded-full" onClick={() => setRev({ id: o.id, rating: 5, comment: '' })}><Star className="w-4 h-4 mr-1" /> Avaliar shopper</Button>)}
        </div>
      ))}
    </section>
  );
};

export default MyShopperOrders;
