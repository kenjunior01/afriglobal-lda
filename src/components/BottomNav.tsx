import { Home, Search, Calculator, Globe2, User } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLang, type TKey } from '@/contexts/LanguageContext';

const navItems: { icon: typeof Home; label: TKey; to: string }[] = [
  { icon: Home, label: 'home', to: '/' },
  { icon: Search, label: 'track', to: '/rastrear' },
  { icon: Calculator, label: 'quote', to: '/cotar' },
  { icon: Globe2, label: 'shoppers', to: '/compras' },
  { icon: User, label: 'account', to: '/conta' },
];

const BottomNav = () => {
  const { t } = useLang();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const go = (to: string) => {
    if (to.includes('#')) {
      const id = to.split('#')[1];
      if (pathname !== '/') navigate('/');
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), pathname === '/' ? 0 : 300);
    } else navigate(to);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-md border-t border-border/50 md:hidden safe-area-bottom">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const active = item.to === pathname;
          return (
            <button
              key={item.to}
              onClick={() => go(item.to)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors ${active ? 'text-primary' : 'text-muted-foreground'}`}
            >
              <item.icon className={`w-5 h-5 ${active ? 'stroke-[2.5]' : ''}`} />
              <span className="text-[10px] font-medium">{t(item.label)}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
