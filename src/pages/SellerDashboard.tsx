import PanelBackground from '@/components/PanelBackground';
import LocationConfirmation from '@/components/LocationConfirmation';
import DashboardOverview from '@/components/DashboardOverview';
import DashboardTracking from '@/components/DashboardTracking';
import DashboardLoadState from '@/components/DashboardLoadState';
import OrderConversationButton from '@/components/OrderConversationButton';
import { hasIdentityPhotos } from '@/lib/service-registration';
import { useEffect, useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { BadgeCheck, Hourglass, Ban, Radar, Plus, Store, Package } from 'lucide-react';
import { mozProvinces } from '@/data/mozProvinces';
import { marketCategories, marketUnits, sellerKindLabel, marketOrderStatus, marketSubtotal } from '@/data/market';
import type { Tables } from '@/integrations/supabase/types';

type Seller = Tables<'sellers'>; type Product = Tables<'market_products'>; type MOrder = Tables<'market_orders'>;
const sel = 'h-10 w-full rounded-xl border border-input bg-background px-3 text-sm';

const SellerDashboard = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [me, setMe] = useState<Seller | null | undefined>(undefined);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<MOrder[]>([]);
  const [myBuys, setMyBuys] = useState<MOrder[]>([]);
  const [reg, setReg] = useState({ kind: 'individual', display_name: '', phone: '', province: '', district: '', bio: '', nuit: '', id_document: '', members_count: '' });
  const [docs, setDocs] = useState<{ bi?: File; selfie?: File; license?: File }>({});
  const [prod, setProd] = useState({ title: '', description: '', category: marketCategories[0], unit: 'kg', price_mzn: '', stock: '', min_order: '1', weight_kg_per_unit: '', district: '' });
  const [pfiles, setPfiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(false);
  const [loadError, setLoadError] = useState('');
  const currentUser = useRef(user?.id); currentUser.current = user?.id;

  const load = async () => {
    if (!user) return;
    const owner = user.id; setLoadError('');
    const { data, error } = await supabase.from('sellers').select('*').eq('user_id', owner).maybeSingle();
    if (currentUser.current !== owner) return;
    if (error) return setLoadError('Não foi possível carregar o seu perfil. Tente novamente.');
    setMe(data);
    const { data: b, error: buyError } = await supabase.from('market_orders').select('*').eq('buyer_user_id', owner).order('created_at', { ascending: false });
    if (currentUser.current !== owner) return;
    if (buyError) return setLoadError('Não foi possível carregar as suas compras.');
    setMyBuys(b || []);
    if (data) {
      const [{ data: p, error: productError }, { data: o, error: orderError }] = await Promise.all([
        supabase.from('market_products').select('*').eq('seller_id', data.id).order('created_at', { ascending: false }),
        supabase.from('market_orders').select('*').eq('seller_id', data.id).order('created_at', { ascending: false }),
      ]);
      if (currentUser.current !== owner) return;
      if (productError || orderError) return setLoadError('Não foi possível carregar produtos e encomendas.');
      setProducts(p || []); setOrders(o || []);
    }
  };
  useEffect(() => { if (!loading && !user) navigate('/auth?next=/mercado/painel'); }, [loading, user, navigate]);
  useEffect(() => { setMe(undefined); setProducts([]); setOrders([]); setMyBuys([]); setLoadError(''); load(); }, [user?.id]);

  const up = async (bucket: string, f: File, kind: string) => {
    if (!user) throw new Error('Entre na sua conta para enviar fotos');
    const path = `${user.id}/${kind}-${Date.now()}.${f.name.split('.').pop() || 'jpg'}`;
    const { error } = await supabase.storage.from(bucket).upload(path, f);
    if (error) throw error;
    return path;
  };

  const register = async () => {
    if (!user) return;
    if (reg.display_name.trim().length < 2 || reg.phone.trim().length < 7 || !reg.province) return toast.error('Preencha nome, telefone e província');
    if (!/^\d{9}$/.test(reg.nuit)) return toast.error('NUIT deve ter 9 dígitos');
    if (!hasIdentityPhotos(docs.bi, docs.selfie) || !docs.bi || !docs.selfie) return toast.error('Adicione a foto do BI e a selfie');
    if ((reg.kind === 'business' || reg.kind === 'cooperative') && !docs.license) return toast.error('Empresas e cooperativas precisam do alvará/certidão');
    setBusy(true);
    try {
      const [id_photo_path, selfie_path, license_path] = await Promise.all([up('kyc', docs.bi, 'seller-bi'), up('kyc', docs.selfie, 'seller-selfie'), docs.license ? up('kyc', docs.license, 'seller-license') : Promise.resolve(null)]);
      const { error } = await supabase.from('sellers').insert({ ...reg, district: reg.district || null, bio: reg.bio || null, id_document: reg.id_document || null, members_count: reg.members_count ? Number(reg.members_count) : null, id_photo_path, selfie_path, license_path, user_id: user.id });
      if (error) throw error;
      toast.success('Registo enviado. A equipa vai verificar os seus documentos.');
      load();
    } catch (e) { toast.error('Não foi possível registar: ' + (e as Error).message); }
    setBusy(false);
  };

  const confirmGps = () => {
    if (!navigator.geolocation) return toast.error('GPS não disponível');
    setChecking(true);
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { data, error } = await supabase.functions.invoke('shopper-checkin', { body: { as: 'seller', lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy } });
      setChecking(false);
      if (error || data?.error) return toast.error(data?.error === 'outside_mz' ? 'Só confirmamos localizações dentro de Moçambique' : 'Não foi possível confirmar');
      toast.success(`Origem confirmada: ${[data.district, data.province].filter(Boolean).join(', ')}`); load();
    }, () => { setChecking(false); toast.error('Permita o acesso à localização'); }, { enableHighAccuracy: true, timeout: 15000 });
  };

  const addProduct = async () => {
    if (!me) return;
    if (prod.title.trim().length < 3 || !(Number(prod.price_mzn) > 0)) return toast.error('Indique o nome e o preço');
    setBusy(true);
    try {
      const photo_paths = await Promise.all(pfiles.slice(0, 5).map((f) => up('market-photos', f, 'p')));
      const { error } = await supabase.from('market_products').insert({
        seller_id: me.id, title: prod.title, description: prod.description || null, category: prod.category, unit: prod.unit,
        price_mzn: Number(prod.price_mzn), stock: prod.stock ? Number(prod.stock) : null, min_order: Number(prod.min_order) || 1,
        weight_kg_per_unit: prod.weight_kg_per_unit ? Number(prod.weight_kg_per_unit) : null,
        province: me.gps_province && mozProvinces.includes(me.gps_province) ? me.gps_province : me.province,
        district: prod.district || me.gps_district || me.district, photo_paths,
      });
      if (error) throw error;
      toast.success('Produto publicado'); setPfiles([]);
      setProd({ ...prod, title: '', description: '', price_mzn: '', stock: '' }); load();
    } catch (e) { toast.error((e as Error).message); }
    setBusy(false);
  };

  const setOrderStatus = async (o: MOrder, status: string) => {
    const { error } = await supabase.from('market_orders').update({ status }).eq('id', o.id);
    if (error) return toast.error(error.message);
    load();
  };

  if (loading || !user || me === undefined || loadError) return <DashboardLoadState error={loadError} onRetry={load} />;

  return (
    <div className="relative isolate min-h-screen pb-24"><PanelBackground variant="seller" />
      <Header />
      <main className="dashboard-page container mx-auto px-4 py-8 max-w-6xl space-y-6">
        <div className="flex items-center gap-2"><Store className="w-5 h-5 text-primary" /><h1 className="font-display text-xl font-bold text-foreground">Painel do vendedor</h1></div>

        {!me ? (
          <section className="rounded-3xl bg-card border border-border/60 p-5 space-y-3">
            <p className="text-sm text-muted-foreground">Venda para todo o país. Produtores, cooperativas, pequenos negócios e empresas — todos verificados para dar confiança aos compradores.</p>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(sellerKindLabel).map(([k, l]) => (
                <button key={k} type="button" onClick={() => setReg({ ...reg, kind: k })} className={`rounded-xl border p-3 text-sm ${reg.kind === k ? 'border-primary bg-primary/10 text-primary font-semibold' : 'border-border text-foreground'}`}>{l}</button>
              ))}
            </div>
            <Input placeholder={reg.kind === 'individual' ? 'Nome do negócio ou o seu nome' : 'Nome da entidade'} value={reg.display_name} onChange={(e) => setReg({ ...reg, display_name: e.target.value })} />
            <Input placeholder="Telefone / WhatsApp" value={reg.phone} onChange={(e) => setReg({ ...reg, phone: e.target.value })} />
            <div className="grid grid-cols-2 gap-2">
              <select className={sel} value={reg.province} onChange={(e) => setReg({ ...reg, province: e.target.value })}><option value="">Província</option>{mozProvinces.map((p) => <option key={p}>{p}</option>)}</select>
              <Input placeholder="Distrito" value={reg.district} onChange={(e) => setReg({ ...reg, district: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Input inputMode="numeric" maxLength={9} placeholder="NUIT (9 dígitos)" value={reg.nuit} onChange={(e) => setReg({ ...reg, nuit: e.target.value.replace(/\D/g, '') })} />
              <Input placeholder="Nº do BI" value={reg.id_document} onChange={(e) => setReg({ ...reg, id_document: e.target.value })} />
            </div>
            {reg.kind === 'cooperative' && <Input type="number" placeholder="Nº de membros" value={reg.members_count} onChange={(e) => setReg({ ...reg, members_count: e.target.value })} />}
            <Textarea maxLength={600} placeholder="O que produz/vende, há quanto tempo, capacidade mensal..." value={reg.bio} onChange={(e) => setReg({ ...reg, bio: e.target.value })} />
            {([['bi', 'Foto do BI do responsável', undefined], ['selfie', 'Selfie do responsável', 'user'], ...(reg.kind === 'business' || reg.kind === 'cooperative' ? [['license', 'Alvará / certidão (foto)', undefined]] : [])] as [keyof typeof docs, string, 'user' | undefined][]).map(([k, l, cap]) => (
              <label key={k} className="flex items-center justify-between rounded-xl border border-dashed border-border p-3 text-sm cursor-pointer">
                <span className="text-foreground">{l}</span><span className="text-xs text-primary">{docs[k] ? '✓ ' + docs[k]?.name.slice(0, 18) : 'Escolher'}</span>
                <input type="file" accept="image/*" capture={cap} className="hidden" onChange={(e) => setDocs({ ...docs, [k]: e.target.files?.[0] })} />
              </label>
            ))}
            <p className="text-[11px] text-muted-foreground">Documentos privados: só a equipa Afri Global os vê.</p>
            <Button className="w-full rounded-full" disabled={busy} onClick={register}>{busy ? 'A enviar...' : 'Enviar para verificação'}</Button>
          </section>
        ) : (
          <>
            <DashboardOverview title="O seu negócio, de província a província" subtitle={`${me.display_name} · Pedidos recebidos no Mercado Nacional.`} records={orders} groups={[
              { key: 'pending', label: 'Solicitados', statuses: ['requested'] },
              { key: 'active', label: 'Em curso', statuses: ['accepted', 'handed_to_afriglobal', 'in_transit', 'out_for_delivery', 'disputed'] },
              { key: 'done', label: 'Entregues', statuses: ['delivered'] },
              { key: 'closed', label: 'Encerrados', statuses: ['rejected', 'cancelled', 'refunded'] },
            ]} extraMetrics={[{ label: 'Produtos ativos', value: products.filter(p => p.active).length, icon: Store }]} />
            <DashboardTracking kind="market" items={orders.map(o => ({ id: o.id, code: products.find(p => p.id === o.product_id)?.title || o.id, status: o.status, origin: [me.district, me.province].filter(Boolean).join(', '), destination: `${o.destination_city}, ${o.destination_province}`, updatedAt: o.updated_at, details: [{ label: 'Quantidade', value: `${o.quantity}` }] }))} />
            <section className="rounded-3xl bg-card border border-border/60 p-5 space-y-2">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-foreground">{me.display_name}</p>
                {me.status === 'verified' ? <Badge><BadgeCheck className="w-3 h-3 mr-1" />Verificado</Badge> : me.status === 'pending' ? <Badge variant="outline"><Hourglass className="w-3 h-3 mr-1" />Em verificação</Badge> : <Badge variant="destructive"><Ban className="w-3 h-3 mr-1" />Suspenso</Badge>}
              </div>
              <p className="text-xs text-muted-foreground">{sellerKindLabel[me.kind]} · {[me.district, me.province].filter(Boolean).join(', ')}</p>
              <LocationConfirmation location={me.gps_verified_at ? { checked_at: me.gps_verified_at, province: me.gps_province, district: me.gps_district } : null} />
              <Button variant="outline" className="w-full rounded-full" disabled={checking} onClick={confirmGps}>{checking ? 'A confirmar...' : 'Confirmar origem por GPS'}</Button>
              <p className="text-[10px] text-muted-foreground">Mostramos só a província e o distrito, nunca a posição exata.</p>
            </section>

            {me.status === 'verified' && (
              <section className="rounded-3xl bg-card border border-border/60 p-5 space-y-2">
                <h2 className="font-semibold text-foreground flex items-center gap-1"><Plus className="w-4 h-4" /> Novo produto</h2>
                <Input placeholder="Nome (ex.: Castanha de caju crua)" value={prod.title} onChange={(e) => setProd({ ...prod, title: e.target.value })} />
                <Textarea placeholder="Descrição, qualidade, época de colheita..." value={prod.description} onChange={(e) => setProd({ ...prod, description: e.target.value })} />
                <div className="grid grid-cols-2 gap-2">
                  <select className={sel} value={prod.category} onChange={(e) => setProd({ ...prod, category: e.target.value })}>{marketCategories.map((c) => <option key={c}>{c}</option>)}</select>
                  <select className={sel} value={prod.unit} onChange={(e) => setProd({ ...prod, unit: e.target.value })}>{marketUnits.map((u) => <option key={u}>{u}</option>)}</select>
                  <Input type="number" placeholder={`Preço MZN / ${prod.unit}`} value={prod.price_mzn} onChange={(e) => setProd({ ...prod, price_mzn: e.target.value })} />
                  <Input type="number" placeholder="Stock disponível" value={prod.stock} onChange={(e) => setProd({ ...prod, stock: e.target.value })} />
                  <Input type="number" placeholder="Pedido mínimo" value={prod.min_order} onChange={(e) => setProd({ ...prod, min_order: e.target.value })} />
                  {!['kg', 'tonelada'].includes(prod.unit) && <Input type="number" placeholder={`kg por ${prod.unit}`} value={prod.weight_kg_per_unit} onChange={(e) => setProd({ ...prod, weight_kg_per_unit: e.target.value })} />}
                </div>
                <Input type="file" accept="image/*" multiple onChange={(e) => setPfiles(Array.from(e.target.files || []).slice(0, 5))} />
                <p className="text-[11px] text-muted-foreground">Até 5 fotos reais do produto (máx. 5 MB cada).</p>
                <Button className="w-full rounded-full" disabled={busy} onClick={addProduct}>{busy ? 'A publicar...' : 'Publicar no Mercado'}</Button>
              </section>
            )}

            {products.length > 0 && (
              <section className="space-y-2">
                <h2 className="font-semibold text-foreground">Os meus produtos</h2>
                {products.map((p) => (
                  <div key={p.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-border p-3 text-sm">
                    <Package className="w-4 h-4 text-muted-foreground" />
                    <span className="min-w-0 flex-1 break-words text-foreground">{p.title} · {Number(p.price_mzn).toLocaleString('pt-MZ')} MZN/{p.unit}</span>
                    <Button size="sm" variant="outline" onClick={async () => { const { error } = await supabase.from('market_products').update({ active: !p.active }).eq('id', p.id); if (error) return toast.error('Não foi possível atualizar o produto'); load(); }}>{p.active ? 'Pausar' : 'Activar'}</Button>
                  </div>
                ))}
              </section>
            )}

            <section className="space-y-2">
              <h2 className="font-semibold text-foreground">Encomendas recebidas</h2>
              {orders.length === 0 && <p className="text-xs text-muted-foreground">Ainda sem encomendas.</p>}
              {orders.map((o) => (
                <div key={o.id} className="rounded-xl border border-border p-3 text-sm space-y-1">
                  <div className="flex flex-wrap justify-between gap-2"><span className="min-w-0 break-words text-foreground">{o.quantity} × {products.find((p) => p.id === o.product_id)?.title}</span><Badge variant="secondary">{marketOrderStatus[o.status]}</Badge></div>
                  <p className="text-xs text-muted-foreground">{o.buyer_name} · {o.buyer_phone} · para {o.destination_city}, {o.destination_province} · {marketSubtotal(Number(o.unit_price_mzn), Number(o.quantity)).toLocaleString('pt-MZ')} MZN</p>
                  {o.note && <p className="text-xs text-foreground">“{o.note}”</p>}
                  <div className="flex flex-wrap gap-2">
                    <OrderConversationButton kind="market" reference={o.id} title={`Pedido Mercado · ${o.destination_city}`} />
                    {o.status === 'requested' && <><Button size="sm" onClick={() => setOrderStatus(o, 'accepted')}>Aceitar</Button><Button size="sm" variant="outline" onClick={() => setOrderStatus(o, 'rejected')}>Recusar</Button></>}
                    {o.status === 'accepted' && <Button size="sm" onClick={() => setOrderStatus(o, 'handed_to_afriglobal')}>Entreguei à Afri Global</Button>}
                  </div>
                </div>
              ))}
            </section>
          </>
        )}

        <section className="space-y-2">
          <h2 className="font-semibold text-foreground">As minhas compras no Mercado</h2>
          {myBuys.length === 0 && <p className="text-xs text-muted-foreground">Nenhuma compra. <Link to="/mercado" className="text-primary">Ver o Mercado</Link></p>}
          {myBuys.map((o) => (
            <div key={o.id} className="flex flex-wrap gap-3 justify-between items-center rounded-lg border border-border p-3 text-sm">
              <span className="text-foreground">{o.quantity} un. · {o.destination_city}</span>
              <OrderConversationButton kind="market" reference={o.id} title={`Compra Mercado · ${o.destination_city}`} />
              <div className="flex items-center gap-2"><Badge variant="secondary">{marketOrderStatus[o.status]}</Badge>
                {o.status === 'requested' && <Button size="sm" variant="ghost" onClick={() => setOrderStatus(o, 'cancelled')}>Cancelar</Button>}</div>
            </div>
          ))}
        </section>
      </main>
      <BottomNav />
    </div>
  );
};

export default SellerDashboard;
