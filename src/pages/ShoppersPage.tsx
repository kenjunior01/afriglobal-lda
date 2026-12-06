import { useEnglishCopy } from '@/lib/english-copy';
import { useLang } from '@/contexts/LanguageContext';
import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import ShopperRecruit from '@/components/ShopperRecruit';
import { MapPin } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import PanelBackground from '@/components/PanelBackground';
import LocationConfirmation from '@/components/LocationConfirmation';
import BottomNav from '@/components/BottomNav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Radar, Flag } from 'lucide-react';
import { BadgeCheck, Plane, Star, ShieldCheck, Camera, Warehouse, Truck, Clock, Plus } from 'lucide-react';
import { daysLeft } from '@/data/shopperStatus';
import { shopperNiches, nicheLabel } from '@/data/shopperNiches';
import CostCalculator from '@/components/CostCalculator';
import { openConversation } from '@/lib/conversations';
import { prohibitedItems } from '@/data/prohibited';
import type { Tables } from '@/integrations/supabase/types';

type Shopper = { id: string; display_name: string; city: string; countries: string; bio: string | null; niches: string[]; service_scope: string; province: string | null; district: string | null; avatar_path: string | null; member_since: string; rating: number | null; reviews: number; completed: number };
type Trip = Tables<'shopper_trips'>;

const steps = [
  { icon: BadgeCheck, t: 'Shopper verificado', d: 'Identidade confirmada pela Afri Global' },
  { icon: Warehouse, t: 'Chega ao nosso armazém', d: 'O shopper entrega-nos a mercadoria' },
  { icon: Camera, t: 'Inspeção com registo', d: 'Conferimos o artigo antes de sair' },
  { icon: Truck, t: 'Entrega nacional', d: 'Até à sua cidade, com rastreio' },
];

const ShoppersPage = () => {
  const tr = useEnglishCopy();
  const { lang } = useLang();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [shoppers, setShoppers] = useState<Record<string, Shopper>>({});
  const [trips, setTrips] = useState<Trip[]>([]);
  const [country, setCountry] = useState('Todos');
  const [niche, setNiche] = useState<string | null>(null);
  const [presence, setPresence] = useState<Record<string, { country_name: string; city: string | null; checked_at: string }>>({});
  const [report, setReport] = useState<{ shopper_id: string; reason: string; details: string } | null>(null);
  const [orderTrip, setOrderTrip] = useState<Trip | null>(null);
  const [reserved, setReserved] = useState<Record<string, number>>({});
  const [kgSel, setKgSel] = useState({ kg: 1, insurance: false });
  const [form, setForm] = useState({ customer_name: '', customer_phone: '', item_description: '', item_link: '', quantity: '1', budget_mzn: '', destination_city: '' });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [presenceError, setPresenceError] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true); setLoadError(false); setPresenceError(false); setPresence({});
    (async () => {
      try {
      const [{ data: s, error: shopperError }, { data: t, error: tripError }] = await Promise.all([
        supabase.rpc('list_verified_shoppers_v3'),
        supabase.from('shopper_trips').select('*').eq('status', 'open').gte('order_deadline', new Date().toISOString().slice(0, 10)).order('order_deadline'),
      ]);
      if (cancelled) return;
      if (shopperError || tripError) { setLoadError(true); return; }
      const map: Record<string, Shopper> = {};
      (s || []).forEach((x: Shopper) => { map[x.id] = x; });
      setShoppers(map);
      const list = (t || []).filter((x) => map[x.shopper_id]);
      setTrips(list);
      if (list.length) {
        const { data: p, error: confirmationError } = await supabase.rpc('trip_presence', { _trip_ids: list.map((x) => x.id) });
        const { data: rk } = await supabase.rpc('trip_kg_reserved', { _trip_ids: list.map((x) => x.id) });
        if (cancelled) return;
        setPresenceError(!!confirmationError);
        const rm: Record<string, number> = {}; (rk || []).forEach((x) => { rm[x.trip_id] = Number(x.reserved); }); setReserved(rm);
        const pm: Record<string, { country_name: string; city: string | null; checked_at: string }> = {}; (p || []).forEach((x) => { pm[x.trip_id] = x; }); setPresence(pm);
      }
      } catch { if (!cancelled) setLoadError(true); }
      finally { if (!cancelled) setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, [revision]);

  const countries = ['Todos', ...Array.from(new Set(trips.map((t) => t.country)))];
  const visible = trips.filter((t) => (country === 'Todos' || t.country === country) && (!niche || shoppers[t.shopper_id]?.niches?.includes(niche)));

  const openOrder = (t: Trip) => {
    if (!user) { toast(tr("Entre na sua conta para encomendar")); return navigate('/auth?next=%2Fcompras'); }
    setOrderTrip(t);
  };

  const presenceBadge = (t: Trip) => {
    return <LocationConfirmation location={presence[t.id]} error={presenceError} />;
  };

  const sendReport = async () => {
    if (!report || !user) return navigate('/auth?next=%2Fcompras');
    const { error } = await supabase.from('shopper_reports').insert({ shopper_id: report.shopper_id, reporter_user_id: user.id, reason: report.reason, details: report.details || null });
    if (error) return toast.error('Não foi possível enviar');
    toast.success(tr("Denúncia recebida. A equipa vai analisar.")); setReport(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderTrip || !user) return;
    const { data: created, error } = await supabase.from('shopper_orders').insert({
      trip_id: orderTrip.id, shopper_id: orderTrip.shopper_id, customer_user_id: user.id,
      customer_name: form.customer_name, customer_phone: form.customer_phone, item_description: form.item_description,
      item_link: form.item_link || null, quantity: Number(form.quantity) || 1, budget_mzn: form.budget_mzn ? Number(form.budget_mzn) : null,
      destination_city: form.destination_city, kg_requested: kgSel.kg > 0 ? kgSel.kg : null, insurance: kgSel.insurance,
    }).select('id').single();
    if (error) return toast.error(tr("Não foi possível enviar o pedido"));
    toast.success(tr("Pedido enviado! Acompanhe na sua conta."));
    setOrderTrip(null);
    if (created) { try { navigate(`/mensagens/${await openConversation("shopper", created.id, form.item_description)}`); } catch { toast.error(tr("Pedido criado. Abra a conversa na sua conta.")); } }
  };

  return (
    <div className="relative isolate min-h-screen pb-24">
      <PanelBackground variant="shopper" />
      <Header />
      <main className="container mx-auto px-4 max-w-2xl py-5 space-y-6">
        <section className="relative overflow-hidden rounded-3xl bg-secondary text-secondary-foreground p-6">
          <Plane className="absolute -right-6 -top-6 w-40 h-40 opacity-10 rotate-12" />
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary-foreground/15 text-[11px] font-semibold mb-3">
            <ShieldCheck className="w-3.5 h-3.5" /> {tr("Garantia Afri Global")}
          </div>
          <h1 className="font-display text-3xl font-bold leading-tight">{tr("Compras lá fora.")}<br /><span>{tr("Seguras cá dentro.")}</span></h1>
          <div className="grid grid-cols-4 gap-2 mt-5">
            {steps.map(({ icon: I, t }) => (
              <div key={t} className="text-center">
                <div className="w-10 h-10 mx-auto rounded-xl bg-secondary-foreground/15 flex items-center justify-center"><I className="w-5 h-5" /></div>
                <p className="text-[10px] mt-1.5 leading-tight opacity-90">{tr(t)}</p>
              </div>
            ))}
          </div>
        </section>

        {Object.values(shoppers).some((x) => x.service_scope !== 'international') && (
          <section>
            <p className="font-display font-semibold text-foreground mb-2 flex items-center gap-1.5"><MapPin className="w-4 h-4 text-secondary" />{tr("Shoppers em Moçambique")}</p>
            <div className="flex gap-2 overflow-x-auto no-scrollbar">
              {Object.values(shoppers).filter((x) => x.service_scope !== 'international').map((x) => (
                <Link key={x.id} to={`/compras/shopper/${x.id}`} className="min-w-[150px] rounded-2xl bg-card border border-border/60 p-3">
                  <p className="text-sm font-semibold text-foreground flex items-center gap-1 truncate">{x.display_name}<BadgeCheck className="w-3.5 h-3.5 text-secondary shrink-0" /></p>
                  <p className="text-[11px] text-muted-foreground truncate">{tr("Área de serviço:")} {x.province || x.city}</p>
                  <p className="text-[11px] flex items-center gap-0.5 mt-1"><Star className="w-3 h-3 fill-accent text-accent" />{x.rating ?? tr('Novo')}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        <div>
          <p className="font-display font-semibold text-foreground mb-2">{tr("O que procura?")}</p>
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {shopperNiches.map(({ id, label, icon: I }) => (
              <button key={id} onClick={() => setNiche(niche === id ? null : id)}
                className={`flex flex-col items-center gap-1 p-2 rounded-2xl border transition-all ${niche === id ? 'border-primary bg-primary/10 scale-[1.03]' : 'border-border/60 bg-card'}`}>
                <I className={`w-5 h-5 ${niche === id ? 'text-primary' : 'text-secondary'}`} />
                <span className="text-[10px] font-medium text-foreground text-center leading-tight">{tr(label)}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {countries.map((c) => (
            <button key={c} onClick={() => setCountry(c)} className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap border ${country === c ? 'bg-foreground text-background border-foreground' : 'bg-card border-border text-foreground'}`}>{tr(c)}</button>
          ))}
        </div>

        <section className="space-y-3">
          {loading && <p role="status" className="text-sm text-muted-foreground">{tr("A carregar shoppers e viagens…")}</p>}
          {loadError && <div role="alert" className="space-y-2 border-l-2 border-destructive pl-3"><p className="text-sm text-foreground">{tr("Não foi possível carregar shoppers e viagens.")}</p><Button variant="outline" onClick={() => setRevision(value => value + 1)}>{tr("Tentar novamente")}</Button></div>}
          {!loading && !loadError && visible.length === 0 && (
            <div className="rounded-3xl border border-dashed border-border p-8 text-center">
              <Plane className="w-8 h-8 mx-auto text-muted-foreground" />
              <p className="text-sm text-muted-foreground mt-2">{tr("Ainda não há viagens abertas. Volte em breve.")}</p>
            </div>
          )}
          {!loading && !loadError && visible.map((t) => {
            const s = shoppers[t.shopper_id];
            const left = daysLeft(t.order_deadline);
            return (
              <div key={t.id} className="rounded-3xl bg-card border border-border/60 p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-primary/15 flex items-center justify-center font-display font-bold text-primary text-lg">{s.display_name[0]}</div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-foreground flex items-center gap-1"><Link to={`/compras/shopper/${s.id}`} className="min-w-0 break-words hover:underline">{s.display_name}</Link> <BadgeCheck className="w-4 h-4 shrink-0 text-secondary" /></p>
                    <p className="text-[11px] text-muted-foreground flex flex-wrap items-center gap-2">
                      <span className="flex items-center gap-0.5"><Star className="w-3 h-3 fill-accent text-accent" />{s.rating ?? tr('Novo')}{s.reviews ? ` (${s.reviews})` : ''}</span>
                      <span>· {s.completed} {tr("entregues")}</span><span>· {s.city}</span>
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-3 p-3 rounded-2xl bg-muted/60">
                  <Plane className="w-5 h-5 text-primary" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-foreground">{t.country}{t.city ? ` · ${t.city}` : ''}</p>
                    <p className="text-[11px] text-muted-foreground">{new Date(t.depart_date).toLocaleDateString(lang === 'en' ? 'en-GB' : 'pt-MZ')} → {new Date(t.return_date).toLocaleDateString(lang === 'en' ? 'en-GB' : 'pt-MZ')}{t.categories ? ` · ${t.categories}` : ''}</p>
                  </div>
                  <span className={`flex items-center gap-1 text-[11px] font-semibold ${left <= 3 ? 'text-destructive' : 'text-foreground'}`}><Clock className="w-3 h-3" />{left}d</span>
                </div>
                {t.kg_capacity != null && (() => { const free = Math.max(0, Number(t.kg_capacity) - (reserved[t.id] || 0)); return (
                  <div className="grid grid-cols-3 gap-2 mt-2 text-center">
                    <div className="rounded-xl bg-muted/60 p-2"><p className="text-sm font-bold text-foreground">{free} kg</p><p className="text-[10px] text-muted-foreground">{tr("disponíveis")}</p></div>
                    <div className="rounded-xl bg-muted/60 p-2"><p className="text-sm font-bold text-foreground">{t.fee_per_kg_mzn ?? '—'}</p><p className="text-[10px] text-muted-foreground">MZN/kg</p></div>
                    <div className="rounded-xl bg-muted/60 p-2"><p className="text-sm font-bold text-foreground">{new Date(t.order_deadline).toLocaleDateString(lang === 'en' ? 'en-GB' : 'pt-MZ', { day: '2-digit', month: 'short' })}</p><p className="text-[10px] text-muted-foreground">{tr("prazo")}</p></div>
                  </div>); })()}
                <div className="mt-2 px-1">{presenceBadge(t)}</div>
                {s.niches?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">{s.niches.map((n) => <span key={n} className="px-2 py-0.5 rounded-full bg-secondary/10 text-secondary text-[10px] font-medium">{tr(nicheLabel(n))}</span>)}</div>
                )}
                {t.fee_note && <p className="text-[11px] text-muted-foreground mt-2 px-1">{t.fee_note}</p>}
                <div className="flex gap-2 mt-3">
                  <Button className="flex-1 rounded-full" onClick={() => openOrder(t)}><Plus className="w-4 h-4 mr-1" />{tr("Reservar kg")}</Button>
                  <Button variant="outline" size="icon" className="rounded-full" aria-label={tr("Denunciar")} onClick={() => user ? setReport({ shopper_id: s.id, reason: 'Comportamento suspeito', details: '' }) : navigate('/auth')}><Flag className="w-4 h-4" /></Button>
                </div>
              </div>
            );
          })}
        </section>

        <CostCalculator />
        <section className="rounded-3xl bg-card border border-border/60 p-4">
          <p className="font-display font-semibold text-foreground mb-2">{tr("Itens proibidos")}</p>
          <div className="flex flex-wrap gap-1.5">{prohibitedItems.map((x) => <span key={x} className="px-2 py-1 rounded-full bg-destructive/10 text-destructive text-[11px]">{tr(x)}</span>)}</div>
          <p className="text-[11px] text-muted-foreground mt-2">{lang === "en" ? "Problem with an order? Contact support with your order reference and evidence." : "Problema com um pedido? Contacte o apoio com a referência e comprovativos."} <a href="/termos" className="text-primary font-medium">{tr("Termos e reembolsos")}</a></p>
        </section>

        <ShopperRecruit />
      </main>

      <Dialog open={!!orderTrip} onOpenChange={(o) => !o && setOrderTrip(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{tr("Encomendar de")} {orderTrip?.country}</DialogTitle></DialogHeader>
          <form onSubmit={submit} className="space-y-3">
            <Textarea required maxLength={1000} placeholder={tr("O que quer comprar? (modelo, cor, tamanho)")} value={form.item_description} onChange={(e) => setForm({ ...form, item_description: e.target.value })} />
            <Input placeholder={tr("Link do produto (opcional)")} value={form.item_link} onChange={(e) => setForm({ ...form, item_link: e.target.value })} />
            <div className="grid grid-cols-2 gap-2">
              <Input type="number" min={1} placeholder={tr("Quantidade")} value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
              <Input type="number" placeholder={tr("Orçamento (MZN)")} value={form.budget_mzn} onChange={(e) => setForm({ ...form, budget_mzn: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Input required placeholder={tr("O seu nome")} value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} />
              <Input required placeholder={tr("Telefone")} value={form.customer_phone} onChange={(e) => setForm({ ...form, customer_phone: e.target.value })} />
            </div>
            <Input required placeholder={tr("Cidade de entrega")} value={form.destination_city} onChange={(e) => setForm({ ...form, destination_city: e.target.value })} />
            {orderTrip && <CostCalculator key={orderTrip.id} feePerKg={orderTrip.fee_per_kg_mzn} onChange={(v) => setKgSel({ kg: v.kg, insurance: v.insurance })} />}
            <p className="text-[11px] text-muted-foreground flex gap-1.5"><ShieldCheck className="w-4 h-4 text-secondary flex-shrink-0" />{tr("O artigo passa pelo armazém da Afri Global e é inspecionado antes de chegar a si.")}</p>
            <Button type="submit" className="w-full rounded-full">{tr("Enviar pedido")}</Button>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={!!report} onOpenChange={(o) => !o && setReport(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{tr("Denunciar shopper")}</DialogTitle></DialogHeader>
          {report && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {['Comportamento suspeito', 'Não entregou', 'Pediu pagamento fora', 'Artigo falso', 'Outro'].map((x) => (
                  <button key={x} onClick={() => setReport({ ...report, reason: x })} className={`px-3 py-1.5 rounded-full border text-xs ${report.reason === x ? 'border-primary bg-primary/10 text-primary' : 'border-border text-foreground'}`}>{tr(x)}</button>
                ))}
              </div>
              <Textarea maxLength={1000} placeholder={tr("Detalhes (opcional)")} value={report.details} onChange={(e) => setReport({ ...report, details: e.target.value })} />
              <Button className="w-full rounded-full" onClick={sendReport}>{tr("Enviar denúncia")}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
      <BottomNav />
    </div>
  );
};

export default ShoppersPage;
