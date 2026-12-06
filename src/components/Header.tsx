import { MapPin, Bell, User, LogIn } from 'lucide-react';
import { useState } from 'react';
import { mozProvinces } from '@/data/mozProvinces';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import BrandLogo from '@/components/BrandLogo';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import AppMenu, { mainLinks } from '@/components/AppMenu';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useLang } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useNotifications } from '@/hooks/useNotifications';

const notificationDestination = (body: string) => body.match(/\/mensagens\/[0-9a-f-]{36}/i)?.[0] || null;
const notificationText = (body: string) => body.replace(/\s*Abra Mensagens:\s*\/mensagens\/[0-9a-f-]{36}/i, '');

const Header = () => {
  const [province, setProvince] = useState(() => {
    const saved = localStorage.getItem('afriglobal-delivery-province');
    return saved && mozProvinces.includes(saved) ? saved : 'all';
  });
  const { lang, setLang, t } = useLang();
  const { user } = useAuth();
  const { items, unread, markAllRead, loading, error, marking, refresh } = useNotifications();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? t('morning') : hour < 18 ? t('afternoon') : t('evening');

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border/50 [@media(max-height:500px)]:static">
      <div className="container mx-auto px-3 sm:px-4">
        <div className="flex items-center justify-between gap-2 h-16">
          <Button variant="ghost" onClick={() => navigate('/')} aria-label={`${greeting} — Afri Global`} className="h-auto shrink-0 p-0 hover:bg-transparent">
            <BrandLogo />
          </Button>

          <nav aria-label={lang === 'pt' ? 'Navegação principal' : 'Main navigation'} className="hidden 2xl:flex items-center gap-1">
            {mainLinks[lang].map(([to, label, I]) => (
              <Button asChild variant="ghost" key={to} className={`header-nav-link h-11 gap-1.5 px-3 rounded-none text-sm ${pathname === to ? 'text-primary font-semibold' : 'text-muted-foreground hover:text-foreground'}`}>
                <Link to={to} aria-current={pathname === to ? 'page' : undefined}><I />{label}</Link>
              </Button>
            ))}
          </nav>

          <div className="flex items-center gap-1">
            <Button variant="ghost"
              onClick={() => setLang(lang === 'pt' ? 'en' : 'pt')}
              className="h-11 px-2 rounded-md border border-border text-xs font-semibold text-foreground"
              aria-label={lang === 'pt' ? 'Switch to English' : 'Mudar para português'}
            >
              {lang === 'pt' ? 'EN' : 'PT'}
            </Button>
            <Popover onOpenChange={open => { if (open) refresh(); }}>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="relative h-11 w-11" aria-label={t('notifications')}>
                  <Bell className="w-[18px] h-[18px] text-muted-foreground" />
                  {unread !== null && unread > 0 && !error && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 bg-primary text-primary-foreground text-[9px] font-bold rounded-full flex items-center justify-center">
                      {unread > 99 ? '99+' : unread}
                    </span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" collisionPadding={12} className="w-80 max-w-[calc(100vw-1.5rem)] p-0">
                <div className="flex flex-wrap items-center justify-between gap-1 px-4 py-3 border-b border-border">
                  <p className="font-semibold text-sm">{t('notifications')}</p>
                  {unread !== null && unread > 0 && <Button variant="ghost" size="sm" disabled={marking || loading} onClick={markAllRead} className="h-auto min-h-11 whitespace-normal text-xs text-primary">{t('markAllRead')}</Button>}
                </div>
                {user && error && <div role="alert" className="p-4 text-xs text-destructive">{lang === 'pt' ? 'Não foi possível atualizar os avisos.' : 'Could not update notifications.'}<Button variant="ghost" size="sm" disabled={loading} onClick={refresh}>{lang === 'pt' ? 'Tentar novamente' : 'Try again'}</Button></div>}
                <div className="max-h-80 overflow-y-auto">
                  {!user ? (
                    <div className="p-4 text-sm text-muted-foreground">
                      {t('signInPrompt')}
                      <Button size="sm" className="mt-3 w-full" onClick={() => navigate('/auth')}>{t('signIn')}</Button>
                    </div>
                  ) : loading && items.length === 0 ? (
                    <p role="status" className="p-4 text-sm text-muted-foreground">{lang === 'pt' ? 'A carregar avisos…' : 'Loading notifications…'}</p>
                  ) : !error && items.length === 0 ? (
                    <p className="p-4 text-sm text-muted-foreground">{t('noNotifications')}</p>
                  ) : items.map((n) => {
                    const destination = notificationDestination(n.body);
                    const content = <><p className="text-xs font-semibold text-foreground">{n.title}</p><p className="text-xs text-muted-foreground">{notificationText(n.body)}</p><p className="text-[10px] text-muted-foreground mt-1">{new Date(n.created_at).toLocaleString(lang === 'pt' ? 'pt-MZ' : 'en-GB')}</p></>;
                    const className = `block px-4 py-3 border-b border-border/50 ${n.read ? '' : 'bg-primary/5'}`;
                    return destination ? <Link key={n.id} to={destination} className={className}>{content}</Link> : <div key={n.id} className={className}>{content}</div>;
                  })}
                </div>
              </PopoverContent>
            </Popover>
            <Button asChild className="hidden sm:inline-flex h-11 px-3 text-xs font-semibold"><Link to={user ? '/conta' : '/auth'}>{user ? <User /> : <LogIn />}{user ? t('account') : t('signIn')}</Link></Button>
            <AppMenu />
          </div>
        </div>
      </div>
      <nav aria-label={lang === 'pt' ? 'Navegação principal' : 'Main navigation'} className="border-t border-border/50 2xl:hidden">
        <div className="container mx-auto flex gap-1 overflow-x-auto overscroll-x-contain px-3 py-1 sm:px-4 [scrollbar-width:thin]">
          {mainLinks[lang].map(([to, label, I]) => (
            <Button asChild variant="ghost" key={to} className={`header-nav-link h-11 shrink-0 rounded-none px-3 text-xs motion-reduce:transition-none ${pathname === to ? 'text-primary font-semibold' : 'text-muted-foreground'}`}>
              <Link to={to} aria-current={pathname === to ? 'page' : undefined}><I />{label}</Link>
            </Button>
          ))}
        </div>
      </nav>
      <div className="border-t border-border/50 bg-muted/50">
        <div className="container mx-auto px-3 sm:px-4 flex items-center gap-2 min-h-11">
          <MapPin className="w-3.5 h-3.5 shrink-0 text-secondary" />
          <span className="text-xs text-muted-foreground shrink-0">{t('deliverTo')}</span>
          <Select value={province} onValueChange={value => { setProvince(value); localStorage.setItem('afriglobal-delivery-province', value); }}>
            <SelectTrigger aria-label={lang === 'pt' ? 'Província de entrega' : 'Delivery province'} className="h-11 w-auto min-w-0 max-w-[230px] gap-2 border-0 bg-transparent shadow-none text-xs font-semibold text-foreground focus:ring-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{lang === 'pt' ? 'Todo Moçambique' : 'All Mozambique'}</SelectItem>
              {mozProvinces.map(name => <SelectItem key={name} value={name}>{name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
    </header>
  );
};

export default Header;
