import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  Compass,
  Globe2,
  MapPin,
  Menu,
  MessageCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  Target,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';

const slides = [
  { src: '/legacy-visual/hero-convoy.jpg', alt: 'Corredor logístico africano' },
  { src: '/legacy-visual/slide-road.jpg', alt: 'Estrada entre mercados africanos' },
  { src: '/legacy-visual/slide-port.jpg', alt: 'Porto de ligação comercial' },
  { src: '/legacy-visual/slide-warehouse.jpg', alt: 'Armazém para comércio regional' },
];

const quickLinks = [
  { label: 'Oportunidades', path: '/opportunities', icon: Search, tone: 'bg-primary/10 text-primary' },
  { label: 'Marketplace', path: '/marketplace', icon: Store, tone: 'bg-secondary/10 text-secondary' },
  { label: 'Rotas africanas', path: '/map', icon: Globe2, tone: 'bg-accent/15 text-accent' },
  { label: 'Intelligence', path: '/intelligence', icon: TrendingUp, tone: 'bg-primary/10 text-primary' },
  { label: 'Empresas', path: '/register', icon: Building2, tone: 'bg-secondary/10 text-secondary' },
  { label: 'Guia', path: '/register', icon: BookOpen, tone: 'bg-accent/15 text-accent' },
];

const services = [
  { path: '/conversations', label: 'Mensagens e negociações', icon: MessageCircle },
  { path: '/opportunities', label: 'Matches inteligentes', icon: Target },
  { path: '/marketplace', label: 'Comprar e vender', icon: Store },
  { path: '/map', label: 'Câmbio e corredores', icon: Compass },
  { path: '/intelligence', label: 'Dados de mercado', icon: TrendingUp },
  { path: '/register', label: 'Criar perfil empresarial', icon: Users },
  { path: '/register', label: 'Verificação e confiança', icon: ShieldCheck },
  { path: '/register', label: 'Começar em África', icon: ArrowRight },
];

const examples = [
  'Comprar algodão da Tanzânia',
  'Encontrar transporte Maputo–Joanesburgo',
  'Vender caju para o Gana',
];

function Brand() {
  return (
    <Link to="/" className="flex items-center gap-2.5 shrink-0" aria-label="AfriGlobal Connect">
      <span className="relative block h-10 w-[51px] shrink-0 overflow-hidden">
        <img src="/legacy-visual/brand-globe-ball.png" alt="" className="absolute left-0 top-0 h-10 w-[51px] object-cover object-left" />
        <img src="/legacy-visual/brand-globe-road.png" alt="" className="absolute left-0 top-0 h-10 w-[51px] object-cover object-left" />
      </span>
      <span className="leading-none">
        <img src="/legacy-visual/brand-name.png" alt="AfriGlobal Connect" className="h-10 w-auto max-w-[145px] object-contain object-left" />
      </span>
    </Link>
  );
}

export function Landing() {
  const navigate = useNavigate();
  const [slide, setSlide] = useState(0);
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [region, setRegion] = useState('all');

  useEffect(() => {
    const timer = window.setInterval(() => setSlide((current) => (current + 1) % slides.length), 8000);
    return () => window.clearInterval(timer);
  }, []);

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    navigate(`/opportunities${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`);
  };

  return (
    <div className="min-h-screen bg-background pb-16 md:pb-0">
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-3 sm:px-5">
          <div className="flex h-16 items-center justify-between gap-3">
            <Brand />
            <nav className="hidden items-center gap-1 xl:flex" aria-label="Navegação principal">
              {[
                ['/', 'Início'],
                ['/opportunities', 'Oportunidades'],
                ['/marketplace', 'Marketplace'],
                ['/map', 'Rotas'],
                ['/conversations', 'Mensagens'],
              ].map(([path, label]) => (
                <Link key={path} to={path} className="rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-primary">
                  {label}
                </Link>
              ))}
            </nav>
            <div className="flex items-center gap-1.5">
              <button type="button" className="hidden h-10 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-muted-foreground hover:bg-muted sm:flex" aria-label="Notificações">
                <Bell className="h-4 w-4" />
              </button>
              <Link to="/login" className="hidden h-10 items-center rounded-lg px-3 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground sm:inline-flex">Entrar</Link>
              <Link to="/register" className="hidden h-10 items-center rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 sm:inline-flex">Criar perfil</Link>
              <button type="button" onClick={() => setMenuOpen((open) => !open)} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border hover:bg-muted xl:hidden" aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}>
                {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
          {menuOpen && (
            <nav className="grid gap-1 border-t border-border py-3 xl:hidden" aria-label="Menu móvel">
              {[
                ['/', 'Início'],
                ['/opportunities', 'Oportunidades'],
                ['/marketplace', 'Marketplace'],
                ['/map', 'Rotas africanas'],
                ['/intelligence', 'Intelligence'],
                ['/conversations', 'Mensagens'],
                ['/register', 'Criar perfil empresarial'],
              ].map(([path, label]) => (
                <Link key={path} to={path} onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-3 text-sm font-medium hover:bg-muted">{label}</Link>
              ))}
            </nav>
          )}
        </div>
        <nav aria-label="Navegação principal" className="border-t border-border/50">
          <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto overscroll-x-contain px-3 py-1 sm:px-5 [scrollbar-width:thin]">
            {[
              ['/', 'Início', Globe2],
              ['/opportunities', 'Oportunidades', Search],
              ['/marketplace', 'Marketplace', Store],
              ['/map', 'Rotas', Compass],
              ['/conversations', 'Mensagens', MessageCircle],
              ['/intelligence', 'Dados', TrendingUp],
            ].map(([path, label, Icon]) => (
              <Link key={path as string} to={path as string} className="header-nav-link flex h-11 shrink-0 items-center gap-1.5 rounded-none px-3 text-xs text-muted-foreground hover:text-primary sm:text-sm">
                {Icon && <Icon className="h-4 w-4" />}{label as string}
              </Link>
            ))}
          </div>
        </nav>
        <div className="border-t border-border/60 bg-muted/45">
          <div className="mx-auto flex min-h-11 max-w-7xl items-center gap-2 px-3 sm:px-5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-secondary" />
            <span className="shrink-0 text-xs text-muted-foreground">Explorar:</span>
            <label className="relative flex min-w-0 items-center">
              <select value={region} onChange={(event) => setRegion(event.target.value)} className="h-10 max-w-[230px] appearance-none bg-transparent pr-7 text-xs font-semibold text-foreground outline-none">
                <option value="all">Toda a África</option>
                <option value="southern">África Austral</option>
                <option value="east">África Oriental</option>
                <option value="west">África Ocidental</option>
                <option value="north">África do Norte</option>
                <option value="central">África Central</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-0 h-3.5 w-3.5 text-muted-foreground" />
            </label>
            <span className="ml-auto hidden items-center gap-1.5 text-[11px] font-medium text-muted-foreground sm:flex"><CheckCircle2 className="h-3.5 w-3.5 text-secondary" /> 54 países conectados</span>
          </div>
        </div>
      </header>

      <main>
        <section className="relative">
          <div className="relative h-[310px] overflow-hidden md:h-[390px]">
            {slides.map((item, index) => (
              <img key={item.src} src={item.src} alt={item.alt} className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1800ms] ${index === slide ? 'opacity-100 animate-[heroZoom_30s_ease-in-out_infinite_alternate]' : 'opacity-0'}`} />
            ))}
            <div className="absolute inset-0 bg-gradient-to-b from-foreground/25 via-foreground/45 to-background" />
            <div className="absolute inset-x-0 bottom-32 z-10 flex justify-center gap-1.5">
              {slides.map((item, index) => <button key={item.src} type="button" onClick={() => setSlide(index)} aria-label={`Imagem ${index + 1}`} className={`h-1.5 rounded-full transition-all ${index === slide ? 'w-6 bg-primary' : 'w-1.5 bg-background/65'}`} />)}
            </div>
            <div className="relative mx-auto max-w-3xl px-4 pt-8 sm:px-6">
              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-background/25 bg-background/15 px-2.5 py-1 backdrop-blur-md">
                <Sparkles className="h-3 w-3 text-primary" />
                <span className="text-[11px] font-semibold text-background">Assistente AfriGlobal</span>
              </div>
              <h1 className="max-w-2xl font-display text-[2rem] font-bold leading-[1.05] text-background drop-shadow-lg md:text-5xl">
                Diga o que procura.<br /><span className="text-primary">Nós conectamos à África.</span>
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-background/85 md:text-base">Comércio, parceiros e corredores logísticos para fazer negócios entre os 54 países africanos.</p>
            </div>
          </div>

          <div className="relative z-10 mx-auto -mt-28 max-w-2xl px-4 sm:px-6">
            <div className="rounded-3xl border border-border/60 bg-card/95 p-3 shadow-2xl backdrop-blur-xl">
              <form onSubmit={submitSearch} className="flex items-center gap-2">
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground"><Sparkles className="h-4 w-4" /></div>
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ex.: encontrar compradores de caju no Gana" className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground" maxLength={200} />
                <button type="submit" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground hover:bg-primary/90" aria-label="Pesquisar"><ArrowRight className="h-4 w-4" /></button>
              </form>
              <div className="no-scrollbar mt-2.5 flex gap-1.5 overflow-x-auto">
                {examples.map((example) => <button key={example} type="button" onClick={() => { setQuery(example); navigate(`/opportunities?q=${encodeURIComponent(example)}`); }} className="shrink-0 rounded-full bg-muted px-3 py-1.5 text-[11px] text-foreground hover:bg-primary/10">{example}</button>)}
              </div>
            </div>
            <div className="mt-3 flex justify-center gap-3 text-[10px] font-medium text-muted-foreground sm:gap-5">
              <span className="flex items-center gap-1"><Target className="h-3 w-3 text-secondary" /> Matches verificados</span>
              <span className="flex items-center gap-1"><ShieldCheck className="h-3 w-3 text-secondary" /> Negócios protegidos</span>
              <span className="hidden items-center gap-1 sm:flex"><Globe2 className="h-3 w-3 text-secondary" /> Pan-africano</span>
            </div>
          </div>
        </section>

        <section className="py-5">
          <div className="mx-auto grid max-w-2xl grid-cols-3 gap-y-5 px-4 sm:grid-cols-6 sm:px-6">
            {quickLinks.map(({ label, path, icon: Icon, tone }) => <Link key={label} to={path} className="group flex flex-col items-center gap-1 text-center"><span className={`grid h-12 w-12 place-items-center rounded-2xl transition-transform group-active:scale-90 ${tone}`}><Icon className="h-5 w-5" /></span><span className="text-[10px] font-medium text-foreground">{label}</span></Link>)}
          </div>
        </section>

        <section className="mx-auto max-w-2xl px-4 pb-7 sm:px-6">
          <div className="grid grid-cols-2 gap-2 rounded-2xl border border-border/70 bg-card p-3 sm:grid-cols-4">
            {[['54', 'países conectados'], ['1.4B', 'consumidores'], ['$3.4T', 'PIB combinado'], ['24/7', 'novas oportunidades']].map(([value, label]) => <div key={label} className="rounded-xl bg-muted/55 px-2 py-3 text-center"><strong className="block font-display text-xl text-primary">{value}</strong><span className="text-[10px] text-muted-foreground">{label}</span></div>)}
          </div>
        </section>

        <section className="border-y border-border/70 bg-card/60 py-8">
          <div className="mx-auto max-w-2xl px-4 sm:px-6">
            <div className="mb-5 flex items-end justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-secondary">AfriGlobal Connect</p><h2 className="mt-1 font-display text-2xl font-bold">Tudo para fazer negócios em África</h2></div><Link to="/register" className="hidden items-center gap-1 text-xs font-semibold text-primary sm:flex">Ver tudo <ArrowRight className="h-3.5 w-3.5" /></Link></div>
            <nav className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Serviços AfriGlobal">
              {services.map(({ path, label, icon: Icon }) => <Link key={label} to={path} className="flex min-h-14 items-center gap-2 rounded-xl border border-border bg-background px-3 py-3 text-left text-xs font-medium transition hover:border-primary/50 hover:bg-primary/5"><Icon className="h-4 w-4 shrink-0 text-primary" /><span>{label}</span></Link>)}
            </nav>
          </div>
        </section>
      </main>

      <footer className="bg-secondary text-secondary-foreground">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
          <div><Brand /><p className="mt-4 text-sm leading-relaxed opacity-75">A infraestrutura digital para comércio, parcerias e logística entre países africanos.</p><div className="mt-4 flex items-center gap-2 text-xs opacity-75"><Globe2 className="h-4 w-4 text-primary" /> 54 países AfCFTA</div></div>
          <div><h3 className="mb-3 font-display text-sm font-semibold">Explorar</h3><div className="grid gap-2 text-sm opacity-75"><Link to="/opportunities" className="hover:opacity-100">Oportunidades</Link><Link to="/marketplace" className="hover:opacity-100">Marketplace</Link><Link to="/intelligence" className="hover:opacity-100">Intelligence</Link><Link to="/map" className="hover:opacity-100">Rotas africanas</Link></div></div>
          <div><h3 className="mb-3 font-display text-sm font-semibold">Confiança</h3><div className="grid gap-2 text-sm opacity-75"><Link to="/register" className="hover:opacity-100">Criar perfil empresarial</Link><Link to="/register" className="hover:opacity-100">Verificação KYC</Link><Link to="/conversations" className="hover:opacity-100">Negociações seguras</Link><Link to="/login" className="hover:opacity-100">Entrar na plataforma</Link></div></div>
          <div><h3 className="mb-3 font-display text-sm font-semibold">Pronto para começar?</h3><p className="mb-4 text-sm opacity-75">Encontre parceiros, clientes e oportunidades além-fronteiras.</p><Link to="/register" className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Criar perfil gratuito <ArrowRight className="h-4 w-4" /></Link></div>
        </div>
        <div className="border-t border-secondary-foreground/10"><div className="mx-auto max-w-7xl px-4 py-4 text-xs opacity-60 sm:px-6">© {new Date().getFullYear()} AfriGlobal Connect. Todos os direitos reservados.</div></div>
      </footer>
      <nav className="safe-area-bottom fixed bottom-0 left-0 right-0 z-50 border-t border-border/50 bg-card/95 backdrop-blur-md md:hidden" aria-label="Navegação móvel">
        <div className="flex h-16 items-center justify-around px-2">
          {[
            ['/', 'Início', Globe2],
            ['/opportunities', 'Oportunidades', Search],
            ['/marketplace', 'Marketplace', Store],
            ['/map', 'Rotas', Compass],
            ['/register', 'Perfil', Users],
          ].map(([path, label, Icon]) => (
            <Link key={path as string} to={path as string} className="flex flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-muted-foreground transition-colors hover:text-primary">
              {Icon && <Icon className="h-5 w-5" />}
              <span className="text-[10px] font-medium">{label as string}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
