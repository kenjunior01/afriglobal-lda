import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, ChevronLeft, ChevronRight, Newspaper, Pause, Play, ShieldCheck } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useLang } from '@/contexts/LanguageContext';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import portImage from '@/assets/slide-port.jpg';
import roadImage from '@/assets/slide-road.jpg';
import warehouseImage from '@/assets/slide-warehouse.jpg';

export function SiteNewsLayout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const hidden = ['/auth', '/reset-password', '/.lovable', '/recibo'].some(path => pathname.startsWith(path));
  return <div className={hidden ? '' : 'xl:pr-72'}>{children}{!hidden && <PublicNewsRail />}</div>;
}

export default function PublicNewsRail() {
  const { lang } = useLang();
  const en = lang === 'en';
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const { data: posts = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['public-news-rail'], staleTime: 60000, refetchInterval: 5 * 60000,
    queryFn: async () => {
      const { data, error } = await supabase.from('blog_posts').select('slug,title,excerpt,published_at,tags').eq('status', 'published').order('published_at', { ascending: false }).limit(4);
      if (error) throw error;
      return data || [];
    },
  });
  const count = posts.length + 1;
  useEffect(() => {
    if (paused || hovered || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setIndex(value => (value + 1) % count), 12000);
    return () => clearInterval(timer);
  }, [paused, hovered, count]);
  const active = index % count;
  const safety = <div className="space-y-3"><ShieldCheck className="h-8 w-8 text-secondary" /><h3 className="font-display text-lg font-bold">{en ? 'Your agreement belongs here' : 'O seu acordo fica aqui'}</h3><p className="text-sm leading-relaxed text-muted-foreground">{en ? 'Keep negotiations, payments evidence and delivery agreements on AfriGlobal. Off-platform arrangements are outside our monitoring and mediation process, without affecting your legal rights.' : 'Mantenha negociações, comprovativos e acordos de entrega na AfriGlobal. O que for tratado fora fica fora do nosso acompanhamento e mediação, sem prejuízo dos direitos previstos na lei.'}</p><Link to="/termos" className="inline-flex items-center gap-1 text-sm font-semibold text-primary">{en ? 'Safety & terms' : 'Segurança e termos'}<ArrowUpRight className="h-4 w-4" /></Link></div>;
  const content = <div className="space-y-6" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onFocusCapture={() => setHovered(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setHovered(false); }}>
    <section className="border-b border-border pb-5"><div className="flex items-center justify-between mb-4"><span className="text-xs uppercase font-semibold text-secondary">{en ? 'AfriGlobal noticeboard' : 'Mural AfriGlobal'}</span><Button size="icon" variant="ghost" className="h-7 w-7" aria-label={paused ? (en ? 'Resume notices' : 'Retomar avisos') : (en ? 'Pause notices' : 'Pausar avisos')} onClick={() => setPaused(value => !value)}>{paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}</Button></div>
      <div className="min-h-[290px]" aria-live="off">{active === 0 ? safety : <Link to={`/blog/${posts[active - 1].slug}`} className="block space-y-3"><Newspaper className="h-7 w-7 text-primary" /><span className="text-xs text-muted-foreground">{en ? 'News' : 'Notícias'} · {new Date(posts[active - 1].published_at).toLocaleDateString(en ? 'en-GB' : 'pt-MZ')}</span><h3 className="font-display font-bold text-lg leading-snug">{posts[active - 1].title}</h3><p className="text-sm text-muted-foreground line-clamp-4">{posts[active - 1].excerpt}</p><span className="text-primary inline-flex gap-1 items-center text-sm font-semibold">{en ? 'Read article' : 'Ler artigo'}<ArrowUpRight className="h-4 w-4" /></span></Link>}</div>
      <div className="flex items-center justify-between mt-3"><span className="text-xs text-muted-foreground">{String(active + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span><div className="flex"><Button size="icon" variant="ghost" className="h-8 w-8" aria-label={en ? 'Previous notice' : 'Aviso anterior'} onClick={() => setIndex(value => (value - 1 + count) % count)}><ChevronLeft className="h-4 w-4" /></Button><Button size="icon" variant="ghost" className="h-8 w-8" aria-label={en ? 'Next notice' : 'Próximo aviso'} onClick={() => setIndex(value => (value + 1) % count)}><ChevronRight className="h-4 w-4" /></Button></div></div>
    </section>
    <section><div className="flex items-center justify-between mb-4"><h2 className="font-display font-bold">{en ? 'Africa · logistics' : 'África · logística'}</h2><Link to="/blog" aria-label={en ? 'All news' : 'Todas as notícias'} className="text-primary"><ArrowUpRight className="h-4 w-4" /></Link></div>
      {isLoading && <p className="text-sm text-muted-foreground">{en ? 'Loading news…' : 'A carregar notícias…'}</p>}
      {isError && <div role="alert"><p className="text-sm text-muted-foreground">{en ? 'News is unavailable.' : 'Notícias indisponíveis.'}</p><Button variant="ghost" size="sm" onClick={() => void refetch()}>{en ? 'Retry' : 'Tentar novamente'}</Button></div>}
      {!isLoading && !isError && posts.length === 0 && <p className="text-sm text-muted-foreground">{en ? 'No published news yet.' : 'Ainda não há notícias publicadas.'}</p>}
      <div className="space-y-3">{posts.map((post, i) => <Link key={post.slug} to={`/blog/${post.slug}`} className="group block overflow-hidden rounded-md border border-border bg-card transition-colors hover:border-primary"><img src={[portImage, roadImage, warehouseImage][i % 3]} alt="" className="h-24 w-full object-cover" loading="lazy" /><div className="p-3"><p className="text-[10px] text-muted-foreground mb-2">{new Date(post.published_at).toLocaleDateString(en ? 'en-GB' : 'pt-MZ')} · {en ? 'Illustrative photo' : 'Foto ilustrativa'}</p><h3 className="text-sm font-semibold leading-snug group-hover:text-primary line-clamp-3">{post.title}</h3></div></Link>)}</div>
    </section>
  </div>;
  return <>
    <aside aria-label={en ? 'News and safety' : 'Notícias e segurança'} className="hidden xl:block fixed right-0 top-24 bottom-0 w-72 border-l border-border bg-background/95 backdrop-blur-sm overflow-y-auto p-5 z-20">{content}</aside>
    <Dialog><DialogTrigger asChild><Button size="icon" variant="secondary" className="xl:hidden fixed right-4 bottom-5 z-30 shadow-lg" aria-label={en ? 'Open news and safety' : 'Abrir notícias e segurança'}><Newspaper className="h-5 w-5" /></Button></DialogTrigger><DialogContent className="max-h-[85dvh] overflow-y-auto"><DialogHeader><DialogTitle>{en ? 'AfriGlobal noticeboard' : 'Mural AfriGlobal'}</DialogTitle></DialogHeader>{content}</DialogContent></Dialog>
  </>;
}