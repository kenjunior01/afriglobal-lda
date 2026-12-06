import PanelBackground from '@/components/PanelBackground';
import DashboardOverview from '@/components/DashboardOverview';
import DashboardTracking from '@/components/DashboardTracking';
import TripLocationConfirmation from '@/components/TripLocationConfirmation';
import ShopperLocationButton from '@/components/ShopperLocationButton';
import DashboardLoadState from '@/components/DashboardLoadState';
import OrderConversationButton from '@/components/OrderConversationButton';
import { hasIdentityPhotos } from '@/lib/service-registration';
import ShopperProfileEditor from '@/components/ShopperProfileEditor';
import { mozProvinces, scopeLabel } from '@/data/mozProvinces';
import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Radar } from 'lucide-react';
import { BadgeCheck, Hourglass, Plane, Plus, Ban, Package } from 'lucide-react';
import { orderStatusLabel } from '@/data/shopperStatus';
import { shopperNiches } from '@/data/shopperNiches';
import type { Tables } from '@/integrations/supabase/types';

type Shopper = Tables<'shoppers'>; type Trip = Tables<'shopper_trips'>; type Order = Tables<'shopper_orders'>;

const nextActions: Record<string, [string, string][]> = {
  requested: [['accepted', 'Aceitar'], ['declined', 'Recusar']],
  accepted: [['purchased', 'Marcar comprado'], ['declined', 'Recusar']],
  purchased: [['handed_to_hub', 'Entreguei à Afri Global']],
};

const ShopperDashboard = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [me, setMe] = useState<Shopper | null | undefined>(undefined);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadError, setLoadError] = useState('');
  const currentUser = useRef(user?.id); currentUser.current = user?.id;
  const [reg, setReg] = useState({ display_name: '', phone: '', city: 'Maputo', countries: '', bio: '', id_document: '', niches: [] as string[], service_scope: 'international', province: '', district: '' });
  const [trip, setTrip] = useState({ country: '', city: '', depart_date: '', return_date: '', order_deadline: '', categories: '', fee_note: '', kg_capacity: '', fee_per_kg_mzn: '' });

  const load = async () => {
    if (!user) return;
    const owner = user.id;
    setLoadError('');
    const { data, error } = await supabase.from('shoppers').select('*').eq('user_id', owner).maybeSingle();
    if (currentUser.current !== owner) return;
    if (error) return setLoadError('Não foi possível carregar o seu perfil. Tente novamente.');
    setMe(data);
    if (data) {
      const [{ data: t, error: tripError }, { data: o, error: orderError }] = await Promise.all([
        supabase.from('shopper_trips').select('*').eq('shopper_id', data.id).order('depart_date', { ascending: false }),
        supabase.from('shopper_orders').select('*').eq('shopper_id', data.id).order('created_at', { ascending: false }),
      ]);
      if (currentUser.current !== owner) return;
      if (tripError || orderError) return setLoadError('Não foi possível carregar viagens e pedidos. Tente novamente.');
      setTrips(t || []); setOrders(o || []);
    }
  };
  useEffect(() => { if (!loading && !user) navigate('/auth?next=/compras/painel'); }, [loading, user, navigate]);
  useEffect(() => { setMe(undefined); setTrips([]); setOrders([]); setLoadError(''); load(); }, [user?.id]);

  const [nuit, setNuit] = useState('');
  const [idPhoto, setIdPhoto] = useState<File | null>(null);
  const [selfie, setSelfie] = useState<File | null>(null);
  const register = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!hasIdentityPhotos(idPhoto, selfie) || !idPhoto || !selfie) return toast.error('Adicione a foto do BI e a selfie');
    const up = async (f: File, n: string) => {
      const path = `${user.id}/${n}-${Date.now()}.${f.name.split('.').pop() || 'jpg'}`;
      const { error } = await supabase.storage.from('kyc').upload(path, f);
      if (error) throw error; return path;
    };
    try {
      const [id_photo_path, selfie_path] = await Promise.all([up(idPhoto, 'bi'), up(selfie, 'selfie')]);
      const { error } = await supabase.from('shoppers').insert({ ...reg, countries: reg.countries || 'Moçambique', province: reg.province || null, district: reg.district || null, nuit, id_photo_path, selfie_path, user_id: user.id });
      if (error) throw error;
      toast.success('Pedido de verificação enviado'); load();
    } catch { toast.error('Verifique os dados e as fotos (máx. 5 MB)'); }
  };
  const addTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!me || me.status !== 'verified') return;
    const { error } = await supabase.from('shopper_trips').insert({ ...trip, shopper_id: me.id, city: trip.city || null, categories: trip.categories || null, fee_note: trip.fee_note || null, kg_capacity: trip.kg_capacity ? Number(trip.kg_capacity) : null, fee_per_kg_mzn: trip.fee_per_kg_mzn ? Number(trip.fee_per_kg_mzn) : null });
    if (error) return toast.error(error.message);
    toast.success('Viagem publicada'); setTrip({ country: '', city: '', depart_date: '', return_date: '', order_deadline: '', categories: '', fee_note: '', kg_capacity: '', fee_per_kg_mzn: '' }); load();
  };
  const [locationRevision, setLocationRevision] = useState(0);
  const setStatus = async (o: Order, status: string) => {
    const { error } = await supabase.from('shopper_orders').update({ status }).eq('id', o.id);
    if (error) return toast.error('Ação não permitida'); load();
  };

  if (loading || !user || me === undefined || loadError) return <DashboardLoadState error={loadError} onRetry={load} />;

  return (
    <div className="relative isolate min-h-screen pb-24"><PanelBackground variant="shopper" />
      <Header />
      <main className="dashboard-page container mx-auto px-4 max-w-6xl py-8 space-y-6">
        {!me && (
          <form onSubmit={register} className="rounded-3xl bg-card border border-border/60 p-5 space-y-3">
            <div className="flex items-center gap-3 mb-1"><BadgeCheck className="w-8 h-8 text-secondary" /><div><h1 className="font-display text-xl font-bold text-foreground">Torne-se shopper verificado</h1><p className="text-xs text-muted-foreground">A Afri Global confirma a sua identidade antes de publicar.</p></div></div>
            <Input required placeholder="Nome público" value={reg.display_name} onChange={(e) => setReg({ ...reg, display_name: e.target.value })} />
            <div className="grid grid-cols-2 gap-2">
              <Input required placeholder="Telefone" value={reg.phone} onChange={(e) => setReg({ ...reg, phone: e.target.value })} />
              <Input required placeholder="Cidade" value={reg.city} onChange={(e) => setReg({ ...reg, city: e.target.value })} />
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {Object.entries(scopeLabel).map(([k, l]) => (
                <button type="button" key={k} onClick={() => setReg({ ...reg, service_scope: k })} className={`rounded-xl border p-2 text-[11px] font-medium ${reg.service_scope === k ? 'border-primary bg-primary/10 text-primary' : 'border-border text-foreground'}`}>{l}</button>
              ))}
            </div>
            {reg.service_scope !== 'international' && (
              <div className="grid grid-cols-2 gap-2">
                <select required className="h-10 rounded-md border border-input bg-background px-3 text-sm" value={reg.province} onChange={(e) => setReg({ ...reg, province: e.target.value })}>
                  <option value="">Província</option>{mozProvinces.map((p) => <option key={p}>{p}</option>)}
                </select>
                <Input required placeholder="Distrito" value={reg.district} onChange={(e) => setReg({ ...reg, district: e.target.value })} />
              </div>
            )}
            {reg.service_scope !== 'local' && <Input required placeholder="Países onde compra (ex: China, Dubai, África do Sul)" value={reg.countries} onChange={(e) => setReg({ ...reg, countries: e.target.value })} />}
            {reg.service_scope !== 'international' && <p className="text-[10px] text-muted-foreground">Depois da aprovação, confirme a sua província e distrito por GPS no painel.</p>}
            <div>
              <p className="text-xs font-medium text-foreground mb-2">As suas especialidades</p>
              <div className="flex flex-wrap gap-1.5">
                {shopperNiches.map(({ id, label, icon: I }) => {
                  const on = reg.niches.includes(id);
                  return <button type="button" key={id} onClick={() => setReg({ ...reg, niches: on ? reg.niches.filter((x) => x !== id) : [...reg.niches, id] })}
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full border text-[11px] ${on ? 'border-primary bg-primary/10 text-primary' : 'border-border text-foreground'}`}><I className="w-3.5 h-3.5" />{label}</button>;
                })}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Input required placeholder="Nº do BI ou passaporte" value={reg.id_document} onChange={(e) => setReg({ ...reg, id_document: e.target.value })} />
              <Input required inputMode="numeric" pattern="\d{9}" title="NUIT tem 9 dígitos" placeholder="NUIT (9 dígitos)" value={nuit} onChange={(e) => setNuit(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {([['id', 'Foto do BI', idPhoto, setIdPhoto, undefined], ['selfie', 'Selfie', selfie, setSelfie, 'user']] as const).map(([k, label, f, set, cap]) => (
                <label key={k} className={`rounded-2xl border-2 border-dashed p-3 text-center cursor-pointer ${f ? 'border-secondary bg-secondary/10' : 'border-border'}`}>
                  <input type="file" accept="image/*" capture={cap as any} className="hidden" required onChange={(e) => (set as any)(e.target.files?.[0] || null)} />
                  <p className="text-xs font-semibold text-foreground">{label}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{f ? (f as File).name : 'Tocar para tirar/escolher'}</p>
                </label>
              ))}
            </div>
            <p className="text-[10px] text-muted-foreground">Fotos guardadas em privado — só a equipa de verificação as vê.</p>
            <Textarea placeholder="Sobre si (experiência, o que compra)" maxLength={500} value={reg.bio} onChange={(e) => setReg({ ...reg, bio: e.target.value })} />
            <Button type="submit" className="w-full rounded-full">Pedir verificação</Button>
          </form>
        )}

        {me && me.status !== 'verified' && (
          <div className="rounded-3xl bg-card border border-border/60 p-6 text-center space-y-2">
            {me.status === 'pending' ? <Hourglass className="w-10 h-10 mx-auto text-accent" /> : <Ban className="w-10 h-10 mx-auto text-destructive" />}
            <p className="font-semibold text-foreground">{me.status === 'pending' ? 'Verificação em análise' : 'Conta suspensa'}</p>
            <p className="text-xs text-muted-foreground">{me.status === 'pending' ? 'A equipa vai contactá-lo para confirmar o documento.' : 'Contacte a Afri Global.'}</p>
          </div>
        )}

        {me?.status === 'verified' && (
          <>
            <DashboardOverview title="A sua atividade de shopper" subtitle={`${me.display_name} · Compras, viagens e pedidos dos clientes.`} records={orders} groups={[
              { key: 'pending', label: 'Solicitados', statuses: ['requested'] },
              { key: 'active', label: 'Em curso', statuses: ['accepted', 'paid', 'purchased', 'in_transit', 'handed_to_hub', 'at_hub', 'inspected', 'out_for_delivery', 'disputed'] },
              { key: 'done', label: 'Entregues', statuses: ['delivered'] },
              { key: 'closed', label: 'Encerrados', statuses: ['declined', 'cancelled', 'refunded'] },
            ]} extraMetrics={[{ label: 'Viagens abertas', value: trips.filter(t => t.status === 'open').length, icon: Plane }]} />
            <DashboardTracking kind="shopper" items={orders.map(o => { const journey = trips.find(t => t.id === o.trip_id); return { id: o.id, tripId: o.trip_id, code: o.item_description, status: o.status, origin: journey ? [journey.city, journey.country].filter(Boolean).join(', ') : null, destination: o.destination_city, updatedAt: o.updated_at, details: [{ label: 'Quantidade', value: `${o.quantity}` }, ...(o.inspection_weight_kg != null ? [{ label: 'Peso inspecionado', value: `${o.inspection_weight_kg} kg` }] : [])] }; })} />
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-secondary text-secondary-foreground flex items-center justify-center font-bold text-lg">{me.display_name[0]}</div>
              <div><p className="font-display font-bold text-foreground flex items-center gap-1">{me.display_name} <BadgeCheck className="w-4 h-4 text-secondary" /></p><p className="text-xs text-muted-foreground">Shopper verificado</p></div>
            </div>

            <ShopperProfileEditor me={me} userId={user.id} onSaved={load} />

            <section className="space-y-2">
              <h2 className="font-semibold text-foreground flex items-center gap-2"><Package className="w-4 h-4" /> Pedidos ({orders.length})</h2>
              {orders.length === 0 && <p className="text-sm text-muted-foreground">Sem pedidos ainda.</p>}
              {orders.map((o) => (
                <div key={o.id} className="rounded-2xl bg-card border border-border/60 p-4 space-y-2">
                  <div className="flex flex-wrap justify-between gap-2"><p className="min-w-0 break-words text-sm font-medium text-foreground">{o.quantity}× {o.item_description}</p><Badge variant="secondary">{orderStatusLabel[o.status]}</Badge></div>
                  <p className="text-[11px] text-muted-foreground">{o.customer_name} · {o.customer_phone} · {o.destination_city}{o.budget_mzn ? ` · até ${o.budget_mzn} MZN` : ''}</p>
                  {o.item_link && <a href={o.item_link} target="_blank" rel="noreferrer" className="text-[11px] text-primary underline break-all">{o.item_link}</a>}
                  <OrderConversationButton kind="shopper" reference={o.id} title={o.item_description} />
                  <div className="flex flex-wrap gap-2">{(nextActions[o.status] || []).map(([s, l]) => <Button key={s} size="sm" variant={s === 'declined' ? 'outline' : 'default'} className="rounded-full" onClick={() => setStatus(o, s)}>{l}</Button>)}</div>
                </div>
              ))}
            </section>

            <form onSubmit={addTrip} className="rounded-3xl bg-card border border-border/60 p-5 space-y-3">
              <h2 className="font-semibold text-foreground flex items-center gap-2"><Plane className="w-4 h-4" /> Publicar viagem</h2>
              <div className="grid grid-cols-2 gap-2">
                <Input required placeholder="País" value={trip.country} onChange={(e) => setTrip({ ...trip, country: e.target.value })} />
                <Input placeholder="Cidade" value={trip.city} onChange={(e) => setTrip({ ...trip, city: e.target.value })} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[10px] text-muted-foreground">
                <label>Partida<Input required type="date" value={trip.depart_date} onChange={(e) => setTrip({ ...trip, depart_date: e.target.value })} /></label>
                <label>Regresso<Input required type="date" value={trip.return_date} onChange={(e) => setTrip({ ...trip, return_date: e.target.value })} /></label>
                <label>Pedidos até<Input required type="date" value={trip.order_deadline} onChange={(e) => setTrip({ ...trip, order_deadline: e.target.value })} /></label>
              </div>
              <Input placeholder="Categorias (roupa, electrónica, peças…)" value={trip.categories} onChange={(e) => setTrip({ ...trip, categories: e.target.value })} />
              <div className="grid grid-cols-2 gap-2">
                <Input required type="number" min={1} max={500} placeholder="Kg disponíveis" value={trip.kg_capacity} onChange={(e) => setTrip({ ...trip, kg_capacity: e.target.value })} />
                <Input required type="number" min={0} placeholder="Taxa por kg (MZN)" value={trip.fee_per_kg_mzn} onChange={(e) => setTrip({ ...trip, fee_per_kg_mzn: e.target.value })} />
              </div>
              <Input placeholder="Comissão / condições (ex: 15% sobre o valor)" value={trip.fee_note} onChange={(e) => setTrip({ ...trip, fee_note: e.target.value })} />
              <Button type="submit" className="w-full rounded-full"><Plus className="w-4 h-4 mr-1" /> Publicar</Button>
            </form>

            <section className="space-y-2">
              <h2 className="font-semibold text-foreground">As minhas viagens</h2>
              <p className="text-xs text-muted-foreground flex gap-1.5"><Radar className="w-4 h-4 text-secondary flex-shrink-0" />Confirme ao mudar de cidade ou país, apenas num local seguro. É uma confirmação aproximada, não acompanhamento em tempo real.</p>
              {trips.map((t) => (
                <div key={t.id} className="flex flex-wrap items-center gap-3 rounded-lg bg-card border border-border/60 p-3">
                  <Plane className="w-4 h-4 text-primary" />
                  <p className="min-w-0 flex-1 break-words text-sm text-foreground">{t.country} · {new Date(t.depart_date).toLocaleDateString('pt-MZ')}</p>
                  {t.status === 'open' && <ShopperLocationButton tripId={t.id} onConfirmed={() => setLocationRevision(value => value + 1)} />}
                  <Button size="sm" variant="ghost" onClick={async () => { const { error } = await supabase.from('shopper_trips').update({ status: t.status === 'open' ? 'closed' : 'open' }).eq('id', t.id); if (error) return toast.error('Não foi possível atualizar a viagem'); load(); }}>{t.status === 'open' ? 'Fechar' : 'Reabrir'}</Button>
                  <div className="w-full"><TripLocationConfirmation tripId={t.id} refreshKey={locationRevision} /></div>
                </div>
              ))}
            </section>
          </>
        )}
      </main>
      <BottomNav />
    </div>
  );
};

export default ShopperDashboard;
