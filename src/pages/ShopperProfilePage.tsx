import { useEnglishCopy } from '@/lib/english-copy';
import { useLang } from '@/contexts/LanguageContext';
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import PanelBackground from '@/components/PanelBackground';
import LocationConfirmation from '@/components/LocationConfirmation';
import BottomNav from '@/components/BottomNav';
import { BadgeCheck, Star, MapPin, Package, ArrowLeft, CalendarDays, ShoppingBag } from 'lucide-react';
import { nicheLabel } from '@/data/shopperNiches';
import { scopeLabel } from '@/data/mozProvinces';
import { signShopperMedia } from '@/lib/shopperMedia';
import { Button } from '@/components/ui/button';
import ProfileConversationButton from '@/components/ProfileConversationButton';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';

type Profile = {
  id: string; display_name: string; city: string; countries: string; bio: string | null; niches: string[];
  service_scope: string; province: string | null; district: string | null; member_since: string;
  avatar_path: string | null; gallery_paths: string[]; rating: number | null; completed: number;
  last_location: { country_name: string; province: string | null; district: string | null; city: string | null; checked_at: string } | null;
  reviews: { rating: number; comment: string | null; created_at: string }[];
};

const Stars = ({ n }: { n: number }) => (
  <span className="flex">{[1, 2, 3, 4, 5].map((i) => <Star key={i} className={`w-3.5 h-3.5 ${i <= n ? 'fill-accent text-accent' : 'text-muted-foreground/40'}`} />)}</span>
);

const ShopperProfilePage = () => {
  const tr = useEnglishCopy();
  const { lang } = useLang();
  const { id } = useParams();
  const [p, setP] = useState<Profile | null | undefined>(undefined);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [zoom, setZoom] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setP(undefined); setUrls({}); setZoom(null); setError(false);
    (async () => {
      if (!id) { setP(null); return; }
      try {
        const { data, error: failure } = await supabase.rpc('shopper_public_profile', { _id: id });
        if (cancelled) return;
        if (failure) { setError(true); return; }
        const prof = (data as unknown as Profile) || null;
        setP(prof);
        if (prof) {
          document.title = `${prof.display_name} · Personal shopper verificado | Afri Global`;
          const media = await signShopperMedia([prof.avatar_path || '', ...(prof.gallery_paths || [])]);
          if (!cancelled) setUrls(media);
        }
      } catch { if (!cancelled) setError(true); }
    })();
    return () => { cancelled = true; };
  }, [id, revision]);

  if (error) return <div className="relative isolate min-h-screen"><PanelBackground variant="shopper" /><Header /><main className="p-8 text-center space-y-3"><p role="alert" className="text-muted-foreground">{tr("Não foi possível carregar este perfil.")}</p><Button onClick={() => setRevision(value => value + 1)}>{tr("Tentar novamente")}</Button></main></div>;
  if (p === undefined) return <div className="relative isolate min-h-screen"><PanelBackground variant="shopper" /><Header /><p role="status" className="p-8 text-center text-muted-foreground">{tr("A carregar perfil…")}</p></div>;
  if (!p) return <div className="relative isolate min-h-screen"><PanelBackground variant="shopper" /><Header /><p className="p-8 text-center text-muted-foreground">{tr("Perfil não encontrado.")}</p></div>;

  const loc = p.last_location;
  const dist = [0, 0, 0, 0, 0];
  p.reviews.forEach((r) => { dist[r.rating - 1]++; });

  return (
    <div className="relative isolate min-h-screen pb-24">
      <PanelBackground variant="shopper" />
      <Header />
      <main className="container mx-auto px-4 max-w-5xl py-6 md:py-10 space-y-7">
        <Link to="/compras" className="text-xs text-muted-foreground flex items-center gap-1"><ArrowLeft className="w-3 h-3" />{tr("Voltar às compras")}</Link>

        <section className="border-b border-border pb-7 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-lg bg-primary flex items-center justify-center overflow-hidden shrink-0">
              {p.avatar_path && urls[p.avatar_path] ? <img src={urls[p.avatar_path]} alt={p.display_name} className="w-full h-full object-cover" /> : <span className="font-display text-3xl font-bold text-primary-foreground">{p.display_name[0]}</span>}
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-xs font-semibold uppercase text-primary flex gap-1.5 items-center"><BadgeCheck className="h-4 w-4" />{lang === 'en' ? 'Verified personal shopper' : 'Personal shopper verificado'}</p>
              <h1 className="font-display text-3xl md:text-4xl font-bold break-words">{p.display_name}</h1>
              <p className="text-sm text-muted-foreground break-words">{tr(scopeLabel[p.service_scope])} · {tr("Área de serviço:")} {p.province || p.city}</p>
              <p className="text-xs text-muted-foreground flex items-start gap-1.5"><CalendarDays className="w-3.5 h-3.5 shrink-0" />{tr("Membro desde")} {new Date(p.member_since).toLocaleDateString(lang === 'en' ? 'en-GB' : 'pt-MZ', { month: 'long', year: 'numeric' })}</p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <ProfileConversationButton key={p.id} profileId={p.id} kind="shopper" name={p.display_name} />
            <Button asChild variant="outline" className="gap-2"><Link to="/compras"><ShoppingBag className="h-4 w-4" />{lang === 'en' ? 'Browse trips' : 'Ver viagens'}</Link></Button>
          </div>
          <div className="grid grid-cols-3 divide-x divide-border border-y border-border py-4 text-center">
            <div className="px-2"><p className="font-bold text-2xl text-primary">{p.rating ?? '—'}</p><p className="text-xs text-muted-foreground">{tr("avaliação")}</p></div>
            <div className="px-2"><p className="font-bold text-2xl">{p.reviews.length}</p><p className="text-xs text-muted-foreground">{tr("comentários")}</p></div>
            <div className="px-2"><p className="font-bold text-2xl">{p.completed}</p><p className="text-xs text-muted-foreground">{tr("entregues")}</p></div>
          </div>
        </section>

        <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-7">
        <div className="space-y-5 min-w-0">

        {p.bio && <section><h2 className="font-semibold text-foreground mb-1">{tr("Sobre")}</h2><p className="text-sm text-muted-foreground whitespace-pre-line break-words">{p.bio}</p></section>}

        <section className="space-y-2">
          <p className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" />{tr("Compra em:")} {p.countries}</p>
          {p.niches?.length > 0 && <div className="flex flex-wrap gap-1">{p.niches.map((n) => <span key={n} className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-medium">{tr(nicheLabel(n))}</span>)}</div>}
        </section>
        </div>
        <LocationConfirmation location={loc} english={lang === 'en'} />
        </div>

        {p.gallery_paths?.length > 0 && (
          <section>
            <h2 className="font-semibold text-foreground mb-2">{tr("Galeria")}</h2>
            <div className="grid grid-cols-3 gap-2">
              {p.gallery_paths.map((g, index) => urls[g] && <Button variant="ghost" key={g} aria-label={`${tr('Galeria')} ${index + 1}`} onClick={() => setZoom(urls[g])} className="h-auto p-0 aspect-square rounded-lg overflow-hidden bg-muted"><img src={urls[g]} alt={`${tr('Galeria')} ${index + 1}`} loading="lazy" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500 motion-reduce:transition-none" /></Button>)}
            </div>
          </section>
        )}

        <section className="space-y-3">
          <h2 className="font-semibold text-foreground">{tr("Avaliações de clientes")}</h2>
          {p.reviews.length > 0 && (
            <div className="space-y-1">
              {[5, 4, 3, 2, 1].map((n) => (
                <div key={n} className="flex items-center gap-2 text-[11px] text-muted-foreground">
                  <span className="w-3">{n}</span><Star className="w-3 h-3 fill-accent text-accent" />
                  <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden"><div className="h-full bg-accent" style={{ width: `${(dist[n - 1] / p.reviews.length) * 100}%` }} /></div>
                  <span className="w-5 text-right">{dist[n - 1]}</span>
                </div>
              ))}
            </div>
          )}
          {p.reviews.length === 0 && <p className="text-sm text-muted-foreground">{tr("Ainda sem avaliações.")}</p>}
          {p.reviews.map((r, i) => (
            <div key={i} className="rounded-lg bg-card border border-border/60 p-4">
              <div className="flex items-center justify-between"><Stars n={r.rating} /><span className="text-[10px] text-muted-foreground">{new Date(r.created_at).toLocaleDateString(lang === 'en' ? 'en-GB' : 'pt-MZ')}</span></div>
              {r.comment && <p className="text-sm text-foreground mt-1.5 break-words">{r.comment}</p>}
              <p className="text-[10px] text-secondary mt-1 flex items-center gap-1"><Package className="w-3 h-3" />{tr("Compra verificada")}</p>
            </div>
          ))}
          <p className="text-[10px] text-muted-foreground">{tr("Só clientes com uma compra entregue podem avaliar.")}</p>
        </section>
      </main>
      <Dialog open={!!zoom} onOpenChange={open => { if (!open) setZoom(null); }}><DialogContent className="max-w-3xl"><DialogTitle className="sr-only">{tr('Galeria')}</DialogTitle>{zoom && <img src={zoom} alt={tr('Galeria')} className="max-h-[75dvh] w-full object-contain" />}</DialogContent></Dialog>
      <BottomNav />
    </div>
  );
};

export default ShopperProfilePage;
