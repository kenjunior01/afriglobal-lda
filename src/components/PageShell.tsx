import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import BrandLogo from './BrandLogo';
import Footer from './Footer';
import WhatsAppSupport from './WhatsAppSupport';
import PanelBackground from './PanelBackground';
import AppMenu from './AppMenu';
import { useLang } from '@/contexts/LanguageContext';

const PageShell = ({ title, children }: { title: string; children: ReactNode }) => {
  const { lang } = useLang();
  return (
  <div className="relative isolate min-h-screen">
    <PanelBackground variant="account" />
    <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border/50">
      <div className="container mx-auto px-4 h-14 flex items-center gap-3">
        <Link to="/" aria-label={lang === 'en' ? 'Back to home' : 'Voltar ao início'} className="shrink-0 text-muted-foreground hover:text-foreground"><ArrowLeft className="w-5 h-5" /></Link>
        <BrandLogo variant="icon" />
        <h1 className="min-w-0 flex-1 break-words font-display font-bold text-foreground">{title}</h1>
        <AppMenu />
      </div>
    </header>
    <main>{children}</main>
    <Footer />
    <WhatsAppSupport />
  </div>
);
};

export default PageShell;
