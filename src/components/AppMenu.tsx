import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, Home, Search, Calculator, Globe2, Building2, AlertTriangle, User, ShieldCheck, Download, BadgeCheck, Store, MessageCircle, LogIn, LogOut, Newspaper, Truck, ArrowUpRight, X } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose, SheetDescription } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import BrandLogo from '@/components/BrandLogo';
import DashboardThemeToggle from '@/components/DashboardThemeToggle';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LanguageContext';
import { whatsappLink } from '@/config/company';

export const mainLinks = {
  pt: [['/', 'Início', Home], ['/rastrear', 'Rastrear', Search], ['/cotar', 'Cotar', Calculator], ['/compras', 'Compras', Globe2], ['/mercado', 'Mercado', Store], ['/mensagens', 'Mensagens', MessageCircle]],
  en: [['/', 'Home', Home], ['/rastrear', 'Track', Search], ['/cotar', 'Quote', Calculator], ['/compras', 'Shoppers', Globe2], ['/mercado', 'Market', Store], ['/mensagens', 'Messages', MessageCircle]],
} as const;

const AppMenu = () => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, isAdmin, signOut } = useAuth();
  const { lang, setLang } = useLang();
  const pt = lang === 'pt';

  const groups: { title: string; items: [string, string, typeof Home][] }[] = [
    { title: pt ? 'Explorar' : 'Explore', items: [['/', pt ? 'Início' : 'Home', Home], ['/desk', 'AfriGlobal Desk', Truck]] },
    { title: pt ? 'Conversas e apoio' : 'Conversations & support', items: [['/mensagens', pt ? 'Mensagens e comprovativos' : 'Messages & receipts', MessageCircle], ['/ia', pt ? 'IA AfriGlobal' : 'AfriGlobal AI', Globe2], ['/guia', pt ? 'Tutorial de uso' : 'User tutorial', ShieldCheck]] },
    { title: pt ? 'Enviar' : 'Ship', items: [['/cotar', pt ? 'Calcular preço' : 'Get a price', Calculator], ['/rastrear', pt ? 'Rastrear envio' : 'Track shipment', Search], ['/carga-perigosa', pt ? 'Carga perigosa' : 'Dangerous goods', AlertTriangle]] },
    { title: pt ? 'Compras internacionais' : 'International shopping', items: [['/compras', pt ? 'Shoppers verificados' : 'Verified shoppers', Globe2], ['/explorar', pt ? 'Câmbio, rotas, voos e navios' : 'Currency, routes, flights & vessels', Globe2], ['/compras/painel', pt ? 'Sou personal shopper' : "I'm a shopper", BadgeCheck]] },
    { title: pt ? 'Mercado Nacional' : 'National market', items: [['/mercado', pt ? 'Produtos das províncias' : 'Provincial products', Store], ['/mercado/painel', pt ? 'Quero vender' : 'Sell', Store]] },
    { title: pt ? 'Empresas' : 'Business', items: [['/empresas', pt ? 'Proposta comercial' : 'Business proposal', Building2], ['/blog', pt ? 'Notícias de logística' : 'Logistics news', Newspaper]] },
    { title: pt ? 'Conta' : 'Account', items: [
      ['/conta', pt ? 'A minha conta' : 'My account', User],
      ['/motorista', pt ? 'Painel do motorista' : 'Driver panel', Truck],
      ...(isAdmin ? [['/admin', pt ? 'Painel da equipa' : 'Team panel', ShieldCheck] as [string, string, typeof Home]] : []),
      ['/install', pt ? 'Instalar app' : 'Install app', Download],
    ] },
    { title: pt ? 'Informações' : 'Information', items: [['/quem-somos', pt ? 'Quem somos' : 'About us', Building2], ['/termos', pt ? 'Termos e reembolsos' : 'Terms & refunds', ShieldCheck]] },
  ];
  const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const query = normalize(search.trim());
  const visibleGroups = groups.map(group => ({ ...group, items: group.items.filter(([, label]) => normalize(`${group.title} ${label}`).includes(query)) })).filter(group => group.items.length > 0);

  return (
    <Sheet open={open} onOpenChange={value => { setOpen(value); if (!value) setSearch(''); }}>
      <SheetTrigger asChild>
        <Button variant="outline" className="menu-trigger h-11 w-11 shrink-0 p-0 sm:w-auto sm:px-3" aria-label={pt ? 'Abrir menu' : 'Open menu'}><Menu /><span className="hidden sm:inline">Menu</span></Button>
      </SheetTrigger>
      <SheetContent side="right" className="service-menu flex h-[100dvh] w-full max-w-none flex-col gap-0 p-0 text-foreground sm:max-w-none motion-reduce:animate-none motion-reduce:transition-none [&>button]:hidden">
        <SheetHeader className="shrink-0 border-b border-border px-4 pb-3 pt-[max(1rem,env(safe-area-inset-top))] sm:px-8 lg:px-12">
          <div className="flex items-center justify-between gap-3">
            <BrandLogo />
            <div className="flex items-center gap-2">
              <div className="hidden sm:block"><DashboardThemeToggle /></div>
              <SheetClose asChild><Button variant="outline" size="icon" className="h-11 w-11 shrink-0" aria-label={pt ? 'Fechar menu' : 'Close menu'}><X /></Button></SheetClose>
            </div>
          </div>
          <SheetTitle className="sr-only">{pt ? 'Todos os serviços' : 'All services'}</SheetTitle>
          <SheetDescription className="sr-only">{pt ? 'Navegação AfriGlobal' : 'AfriGlobal navigation'}</SheetDescription>
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <nav aria-label={pt ? 'Atalhos principais' : 'Main shortcuts'} className="menu-primary border-b border-border px-4 py-5 sm:px-8 sm:py-8 lg:border-b-0 lg:border-r lg:px-12 lg:py-10">
              <p className="mb-4 text-xs font-semibold uppercase text-secondary">AfriGlobal Connect</p>
              {mainLinks[lang].map(([to, label]: readonly [string, string, typeof Home], index: number) => (
                <SheetClose asChild key={to}>
                  <Button asChild variant="ghost" className="menu-editorial-link h-auto min-h-12 w-full justify-start gap-4 whitespace-normal rounded-none border-b border-border px-0 py-3 text-left text-foreground font-display text-xl sm:py-4 sm:text-3xl lg:text-4xl">
                    <Link to={to} aria-current={pathname === to ? 'page' : undefined}>
                      <span className="menu-link-number text-xs font-medium text-muted-foreground">{String(index + 1).padStart(2, '0')}</span>
                      <span className="min-w-0 flex-1 break-words">{label}</span><ArrowUpRight className="menu-link-arrow" />
                    </Link>
                  </Button>
                </SheetClose>
              ))}
            </nav>
            <nav aria-label={pt ? 'Todos os serviços' : 'All services'} className="px-4 py-5 sm:px-8 sm:py-8 lg:px-10 lg:py-10">
              <div className="mb-6 flex items-center gap-3 border-b border-border pb-4">
                <Search className="h-5 w-5 shrink-0 text-secondary" />
                <Input value={search} onChange={e => setSearch(e.target.value)} type="search" aria-label={pt ? 'Pesquisar serviços' : 'Search services'} placeholder={pt ? 'Pesquisar serviços' : 'Search services'} className="h-11 min-w-0 border-0 bg-transparent px-1 shadow-none" />
                {search && <Button variant="ghost" size="icon" aria-label={pt ? 'Limpar pesquisa' : 'Clear search'} onClick={() => setSearch('')}><X /></Button>}
              </div>
              <div className="grid gap-x-6 gap-y-6 sm:grid-cols-2">
          {visibleGroups.map((g) => (
            <section key={g.title} className="menu-service-group min-w-0">
              <h2 className="text-xs font-semibold text-secondary mb-2">{g.title}</h2>
              {g.items.map(([to, label, I]) => (
                <SheetClose asChild key={to}>
                  <Button asChild variant="ghost" className={`menu-service-link h-auto min-h-11 w-full justify-start gap-3 whitespace-normal rounded-md px-2 py-2.5 text-left text-sm motion-reduce:transition-none ${pathname === to ? 'bg-primary/10 text-primary font-semibold' : 'text-foreground hover:bg-muted'}`}>
                    <Link to={to} aria-current={pathname === to ? 'page' : undefined}><I /><span className="min-w-0 flex-1 break-words">{label}</span></Link>
                  </Button>
                </SheetClose>
              ))}
            </section>
          ))}
              </div>
              {visibleGroups.length === 0 && <p role="status" className="py-6 text-sm text-muted-foreground">{pt ? 'Nenhum serviço encontrado.' : 'No services found.'}</p>}
            </nav>
          </div>
        </div>
          <div className="shrink-0 border-t border-border bg-background px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-8 lg:px-12 flex flex-wrap items-center gap-2">
            <Button variant="ghost" className="h-11 px-2 text-xs" aria-label={pt ? 'Switch to English' : 'Mudar para português'} onClick={() => setLang(pt ? 'en' : 'pt')}>{pt ? 'EN' : 'PT'}</Button>
            <div className="sm:hidden"><DashboardThemeToggle /></div>
            <Button asChild variant="ghost" className="hidden sm:inline-flex h-11"><a href={whatsappLink()} target="_blank" rel="noreferrer"><MessageCircle className="text-secondary" /> WhatsApp</a></Button>
            <div className="flex-1" />
            <SheetClose asChild><Button asChild variant="outline" className="h-11"><Link to="/mensagens" aria-label={pt ? 'Mensagens' : 'Messages'}><MessageCircle /><span className="hidden sm:inline">{pt ? 'Mensagens' : 'Messages'}</span></Link></Button></SheetClose>
            <SheetClose asChild>
              {user
                ? <Button variant="outline" className="h-11" onClick={async () => { await signOut(); navigate('/'); }}><LogOut /> {pt ? 'Sair' : 'Sign out'}</Button>
                : <Button asChild className="h-11"><Link to="/auth"><LogIn /> {pt ? 'Entrar' : 'Sign in'}</Link></Button>}
            </SheetClose>
          </div>
      </SheetContent>
    </Sheet>
  );
};

export default AppMenu;
