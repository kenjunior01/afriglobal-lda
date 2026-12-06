import { useEnglishCopy } from '@/lib/english-copy';
import { useLang } from '@/contexts/LanguageContext';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import PanelBackground from '@/components/PanelBackground';
import LocationConfirmation from '@/components/LocationConfirmation';
import BottomNav from '@/components/BottomNav';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { BadgeCheck, MapPin, Radar, Store, Truck, HandHeart, Plus, MessageCircle, FileCheck2, Package } from 'lucide-react';
import { mozProvinces } from '@/data/mozProvinces';
import { marketCategories, sellerKindLabel, marketSubtotal, marketWeightKg } from '@/data/market';
import { signMarketPhotos } from '@/lib/marketMedia';
import { requestAccountPath } from '@/lib/chat-actions';
import { openConversation } from '@/lib/conversations';
import MarketSellerProfile from '@/components/MarketSellerProfile';
import type { Tables, Database } from '@/integrations/supabase/types';

type Product = Tables<'market_products'>;
type Req = Tables<'market_requests'>;
type SellerPub = Database['public']['Functions']['market_sellers_public']['Returns'][number];

const sel = 'h-10 rounded-xl border border-input bg-background px-3 text-sm';

const MarketPage = () => {
  const tr = useEnglishCopy();
  const { lang } = useLang();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<'products' | 'requests'>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [sellers, setSellers] = useState<Record<string, SellerPub>>({});
  const [requests, setRequests] = useState<Req[]>([]);
  const [photos, setPhotos] = useState<Record<string, string>>({});
  const [prov, setProv] = useState(''); const [cat, setCat] = useState(''); const [q, setQ] = useState('');
  const [buy, setBuy] = useState<Product | null>(null);
  const [profile, setProfile] = useState<SellerPub | null>(null);
  const [order, setOrder] = useState({ quantity: '', buyer_name: '', buyer_phone: '', destination_province: '', destination_city: '', note: '' });
  const [reqOpen, setReqOpen] = useState(false);
  const [req, setReq] = useState({ title: '', details: '', from_province: '', to_province: '', quantity: '', budget_mzn: '' });

  const load = async () => {
    const [{ data: p }, { data: r }] = await Promise.all([
      supabase.from('market_products').select('*').eq('active', true).order('created_at', { ascending: false }).limit(200),
      supabase.from('market_requests').select('*').eq('status', 'open').order('created_at', { ascending: false }).limit(100),
    ]);
    setProducts(p || []); setRequests(r || []);
    const ids = [...new Set((p || []).map((x) => x.seller_id))];
    if (ids.length) {
      const { data: s } = await supabase.rpc('market_sellers_public', { _ids: ids });
      setSellers(Object.fromEntries((s || []).map((x) => [x.id, x])));
    }
    setPhotos(await signMarketPhotos((p || []).map((x) => x.photo_paths[0])));
  };
  useEffect(() => { load(); }, []);

  const list = useMemo(() => products.filter((p) => sellers[p.seller_id]
    && (!prov || p.province === prov) && (!cat || p.category === cat)
    && (!q || `${p.title} ${p.description || ''}`.toLowerCase().includes(q.toLowerCase()))), [products, sellers, prov, cat, q]);

  const byProvince = useMemo(() => {
    const m: Record<string, number> = {};
    products.forEach((p) => { if (sellers[p.seller_id]) m[p.province] = (m[p.province] || 0) + 1; });
    return m;
  }, [products, sellers]);

  const needAuth = () => { if (!user) { toast(tr("Entre na sua conta para continuar")); navigate(requestAccountPath(undefined, '/mercado') || '/auth'); return true; } return false; };

  const submitOrder = async () => {
    if (!buy || needAuth() || !user) return;
    const qty = Number(order.quantity);
    if (!(qty >= Number(buy.min_order))) return toast.error(`Mínimo: ${buy.min_order} ${buy.unit}`);
    if (!order.buyer_name || !order.buyer_phone || !order.destination_province || !order.destination_city) return toast.error(tr("Preencha os seus dados e o destino"));
    const { data: created, error } = await supabase.from('market_orders').insert({
      product_id: buy.id, seller_id: buy.seller_id, buyer_user_id: user.id, unit_price_mzn: buy.price_mzn,
      quantity: qty, buyer_name: order.buyer_name, buyer_phone: order.buyer_phone,
      destination_province: order.destination_province, destination_city: order.destination_city, note: order.note || null,
    }).select('id').single();
    if (error) return toast.error(tr("Não foi possível enviar o pedido"));
    toast.success(tr("Pedido enviado ao vendedor"));
    setBuy(null);
    if (created) { try { navigate(`/mensagens/${await openConversation('market', created.id, buy.title)}`); } catch { toast.error(tr("Pedido criado. Abra a conversa nas suas compras do Mercado.")); } }
  };

  const submitReq = async () => {
    if (needAuth() || !user) return;
    if (req.title.trim().length < 3 || !req.to_province) return toast.error(tr("Diga o que procura e para onde"));
    const { error } = await supabase.from('market_requests').insert({ user_id: user.id, title: req.title, details: req.details || null, from_province: req.from_province || null, to_province: req.to_province, quantity: req.quantity || null, budget_mzn: req.budget_mzn ? Number(req.budget_mzn) : null });
    if (error) return toast.error(tr("Não foi possível enviar o pedido"));
    toast.success(tr("Pedido publicado — vendedores de todo o país podem vê-lo"));
    setReqOpen(false); setReq({ title: '', details: '', from_province: '', to_province: '', quantity: '', budget_mzn: '' }); load();
  };

  return (
    <div className="relative isolate min-h-screen pb-24">
      <PanelBackground variant="seller" />
      <Header />
      <main className="container mx-auto px-4 pt-20 space-y-6 max-w-5xl">
        <section className="relative overflow-hidden rounded-3xl bg-primary text-primary-foreground p-6">
          
          <p className="relative text-[11px] font-semibold uppercase tracking-wider opacity-80">{tr("Mercado Nacional")}</p>
          <h1 className="relative font-display text-2xl md:text-3xl font-bold leading-tight mt-1">{lang === "en" ? <>National market<br />Connecting Mozambique.</> : <>Mercado Nacional<br />Vamos ligar o país.</>}</h1>
          <p className="relative text-sm opacity-90 mt-2 max-w-lg">{lang === "en" ? "Buy from verified producers, cooperatives and small businesses across the provinces. AfriGlobal coordinates transport." : "Compre directamente de produtores, cooperativas e pequenos negócios verificados de todas as províncias. A Afri Global faz o transporte."}</p>
          <div className="relative flex flex-wrap gap-2 mt-4">
            <Link to="/mercado/painel" className="inline-flex items-center gap-2 rounded-full bg-background text-foreground px-4 py-2 text-sm font-semibold"><Store className="w-4 h-4" />{tr("Quero vender")}</Link>
            <button onClick={() => { if (!needAuth()) setReqOpen(true); }} className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/15 px-4 py-2 text-sm font-semibold"><HandHeart className="w-4 h-4" />{tr("Pedir um produto")}</button>
          </div>
          <div className="relative grid grid-cols-3 gap-2 mt-5 text-[11px]">
            {[[BadgeCheck, 'BI, NUIT e selfie verificados'], [Radar, 'Origem confirmada por GPS'], [Truck, 'Transporte Afri Global']].map(([I, t]) => {
              const Icon = I as typeof Truck;
              return <div key={tr(t as string)} className="rounded-xl bg-primary-foreground/10 p-2"><Icon className="w-4 h-4 mb-1" />{tr(t as string)}</div>;
            })}
          </div>
        </section>

        <div className="flex gap-2 overflow-x-auto pb-1">
          <button onClick={() => setProv('')} className={`shrink-0 rounded-full px-3 py-1.5 text-xs border ${!prov ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-foreground'}`}>{tr("Todo o país")}</button>
          {mozProvinces.map((p) => (
            <button key={p} onClick={() => setProv(p)} className={`shrink-0 rounded-full px-3 py-1.5 text-xs border ${prov === p ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-foreground'}`}>{p}{byProvince[p] ? ` · ${byProvince[p]}` : ''}</button>
          ))}
        </div>

        <div className="flex rounded-full bg-muted p-1 w-fit">
          {([['products', 'Produtos'], ['requests', `${lang === 'en' ? 'Wanted' : 'Procura-se'} (${requests.length})`]] as const).map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)} className={`rounded-full px-4 py-1.5 text-sm ${tab === k ? 'bg-background shadow font-semibold text-foreground' : 'text-muted-foreground'}`}>{tr(l)}</button>
          ))}
        </div>

        {tab === 'products' ? (
          <>
            <div className="flex flex-col sm:flex-row gap-2">
              <Input placeholder={tr("Procurar: castanha, mel, capulana...")} value={q} onChange={(e) => setQ(e.target.value)} className="rounded-xl" />
              <select className={sel} value={cat} onChange={(e) => setCat(e.target.value)}>
                <option value="">{tr("Todas as categorias")}</option>
                {marketCategories.map((c) => <option key={c} value={c}>{tr(c)}</option>)}
              </select>
            </div>
            {list.length === 0 && (
              <div className="rounded-3xl border border-dashed border-border p-8 text-center space-y-2">
                <Package className="w-8 h-8 mx-auto text-muted-foreground" />
                <p className="font-semibold text-foreground">{lang === "en" ? `No products ${prov ? `in ${prov}` : "published"} yet.` : `Ainda não há produtos ${prov ? `em ${prov}` : "publicados"}.`}</p>
                <p className="text-sm text-muted-foreground">{tr("Seja o primeiro vendedor da sua província.")}</p>
                <Button asChild className="rounded-full"><Link to="/mercado/painel">{tr("Começar a vender")}</Link></Button>
              </div>
            )}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {list.map((p) => {
                const s = sellers[p.seller_id];
                return (
                  <article key={p.id} className="rounded-2xl border border-border/60 bg-card overflow-hidden flex flex-col">
                    <div className="aspect-[4/3] bg-muted">{photos[p.photo_paths[0]] ? <img src={photos[p.photo_paths[0]]} alt={p.title} loading="lazy" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><Package className="w-8 h-8 text-muted-foreground" /></div>}</div>
                    <div className="p-3 flex-1 flex flex-col gap-1">
                      <p className="text-[10px] uppercase tracking-wide text-secondary font-semibold">{tr(p.category)}</p>
                      <h3 className="font-semibold text-sm text-foreground leading-tight">{p.title}</h3>
                      <p className="text-primary font-bold">{Number(p.price_mzn).toLocaleString(lang === 'en' ? 'en-GB' : 'pt-MZ')} MZN<span className="text-xs text-muted-foreground font-normal">/{p.unit}</span></p>
                      <p className="text-[11px] text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" />{[p.district, p.province].filter(Boolean).join(', ')}</p>
                      <Button variant="link" onClick={() => setProfile(s)} className="h-auto p-0 justify-start text-left whitespace-normal text-xs"><BadgeCheck className="w-3 h-3 text-primary shrink-0" /><span className="break-words">{s.display_name} · {tr(sellerKindLabel[s.kind])}</span></Button>
                      <div className="flex flex-wrap gap-1">
                        {s.has_license && <Badge variant="outline" className="text-[9px] px-1.5"><FileCheck2 className="w-2.5 h-2.5 mr-0.5" />{tr("Alvará")}</Badge>}
                        {Number(s.delivered) > 0 && <Badge variant="outline" className="text-[9px] px-1.5">{s.delivered} {lang === "en" ? "deliveries" : "entregas"}</Badge>}
                      </div>
                      {s.gps_verified_at && <LocationConfirmation location={{ checked_at: s.gps_verified_at, province: s.gps_province, district: s.gps_district }} />}
                      <Button size="sm" className="mt-auto rounded-full" onClick={() => { if (needAuth()) return; setOrder({ ...order, quantity: String(p.min_order) }); setBuy(p); }}>{tr("Encomendar")}</Button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        ) : (
          <div className="space-y-3">
            <Button className="rounded-full" onClick={() => { if (!needAuth()) setReqOpen(true); }}><Plus className="w-4 h-4 mr-1" />{tr("Publicar o que procuro")}</Button>
            {requests.length === 0 && <p className="text-sm text-muted-foreground">{tr("Ainda não há pedidos. Diga o que procura e os vendedores de outras províncias respondem.")}</p>}
            {requests.map((r) => (
              <div key={r.id} className="rounded-2xl border border-border/60 bg-card p-4 space-y-1">
                <p className="font-semibold text-foreground">{r.title}</p>
                {r.details && <p className="text-sm text-muted-foreground">{r.details}</p>}
                <p className="text-xs text-muted-foreground">{r.from_province ? `${lang === 'en' ? 'From' : 'De'} ${r.from_province} ` : tr('De qualquer província') + ' '}→ {r.to_province}{r.quantity ? ` · ${r.quantity}` : ''}{r.budget_mzn ? ` · ${lang === 'en' ? 'up to' : 'até'} ${Number(r.budget_mzn).toLocaleString(lang === 'en' ? 'en-GB' : 'pt-MZ')} MZN` : ''}</p>
                <Button size="sm" variant="outline" onClick={async () => { if (needAuth()) return; const { data, error } = await supabase.rpc("open_market_proposal", { _request: r.id }); if (error || !data) return toast.error(lang === "en" ? "Only verified sellers can send proposals. Complete your seller registration first." : "Só vendedores verificados podem enviar propostas. Complete primeiro o cadastro de vendedor."); navigate(`/mensagens/${data}`); }}><MessageCircle className="w-3 h-3" />{tr("Tenho este produto")}</Button>
              </div>
            ))}
          </div>
        )}
      </main>
      <MarketSellerProfile seller={profile} onClose={() => setProfile(null)} />

      <Dialog open={!!buy} onOpenChange={(o) => !o && setBuy(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{buy?.title}</DialogTitle></DialogHeader>
          {buy && (
            <div className="space-y-2">
              {buy.description && <p className="text-sm text-muted-foreground">{buy.description}</p>}
              <div className="flex gap-2 items-center">
                <Input type="number" min={Number(buy.min_order)} value={order.quantity} onChange={(e) => setOrder({ ...order, quantity: e.target.value })} />
                <span className="text-sm text-muted-foreground shrink-0">{buy.unit} (mín. {buy.min_order})</span>
              </div>
              <Input placeholder={tr("O seu nome")} value={order.buyer_name} onChange={(e) => setOrder({ ...order, buyer_name: e.target.value })} />
              <Input placeholder={tr("Telefone")} value={order.buyer_phone} onChange={(e) => setOrder({ ...order, buyer_phone: e.target.value })} />
              <select className={`${sel} w-full`} value={order.destination_province} onChange={(e) => setOrder({ ...order, destination_province: e.target.value })}>
                <option value="">{tr("Província de destino")}</option>{mozProvinces.map((p) => <option key={p}>{p}</option>)}
              </select>
              <Input placeholder={tr("Cidade / bairro de entrega")} value={order.destination_city} onChange={(e) => setOrder({ ...order, destination_city: e.target.value })} />
              <Textarea placeholder={tr("Nota ao vendedor (opcional)")} value={order.note} onChange={(e) => setOrder({ ...order, note: e.target.value })} />
              <div className="rounded-xl bg-muted p-3 text-sm">
                <p className="flex justify-between"><span>{tr("Produto")}</span><b>{marketSubtotal(Number(buy.price_mzn), Number(order.quantity)).toLocaleString(lang === 'en' ? 'en-GB' : 'pt-MZ')} MZN</b></p>
                <p className="flex justify-between text-muted-foreground"><span>{tr("Frete Afri Global")}</span><span>{tr("cotado no WhatsApp")}</span></p>
                <Link to="/cotar" className="text-xs text-primary">{tr("Estimar o frete na calculadora")}</Link>
              </div>
              <p className="text-[11px] text-muted-foreground">{tr("Pague só depois de o vendedor aceitar e de a Afri Global confirmar o frete.")}</p>
              <Button className="w-full rounded-full" onClick={submitOrder}><MessageCircle className="w-4 h-4 mr-1" />{tr("Enviar pedido")}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={reqOpen} onOpenChange={setReqOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{tr("O que procura?")}</DialogTitle></DialogHeader>
          <div className="space-y-2">
            <Input placeholder={tr("Ex.: 200 kg de castanha de caju")} value={req.title} onChange={(e) => setReq({ ...req, title: e.target.value })} />
            <Textarea placeholder={tr("Detalhes (qualidade, prazo...)")} value={req.details} onChange={(e) => setReq({ ...req, details: e.target.value })} />
            <select className={`${sel} w-full`} value={req.from_province} onChange={(e) => setReq({ ...req, from_province: e.target.value })}>
              <option value="">{tr("De qualquer província")}</option>{mozProvinces.map((p) => <option key={p}>{p}</option>)}
            </select>
            <select className={`${sel} w-full`} value={req.to_province} onChange={(e) => setReq({ ...req, to_province: e.target.value })}>
              <option value="">{tr("Entregar em...")}</option>{mozProvinces.map((p) => <option key={p}>{p}</option>)}
            </select>
            <div className="flex gap-2">
              <Input placeholder={tr("Quantidade")} value={req.quantity} onChange={(e) => setReq({ ...req, quantity: e.target.value })} />
              <Input type="number" placeholder={tr("Orçamento MZN")} value={req.budget_mzn} onChange={(e) => setReq({ ...req, budget_mzn: e.target.value })} />
            </div>
            <Button className="w-full rounded-full" onClick={submitReq}>{tr("Publicar pedido")}</Button>
          </div>
        </DialogContent>
      </Dialog>
      <Footer />
      <BottomNav />
    </div>
  );
};

export default MarketPage;
