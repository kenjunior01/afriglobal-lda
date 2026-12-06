import { useState, useEffect } from 'react';
import { Download, Smartphone, Share, ArrowDown, Check, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import PanelBackground from '@/components/PanelBackground';

const InstallApp = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isIOSDevice = /iPad|iPhone|iPod/.test(navigator.userAgent);
    setIsIOS(isIOSDevice);

    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    if (isStandalone) setIsInstalled(true);

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') setIsInstalled(true);
    setDeferredPrompt(null);
  };

  return (
    <div className="relative isolate min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <PanelBackground variant="account" />
      <div className="max-w-md w-full text-center space-y-6">
        <div className="w-20 h-20 rounded-2xl bg-primary mx-auto flex items-center justify-center shadow-lg">
          <Truck className="w-10 h-10 text-primary-foreground" />
        </div>

        <div>
          <h1 className="font-display text-2xl font-bold text-foreground mb-2">
            Instalar Afri Global
          </h1>
          <p className="text-muted-foreground text-sm">
            Acesse a plataforma directamente do ecrã inicial do seu telemóvel.
          </p>
        </div>

        {isInstalled ? (
          <div className="flex items-center justify-center gap-2 text-secondary font-medium">
            <Check className="w-5 h-5" />
            App já instalada!
          </div>
        ) : isIOS ? (
          <div className="bg-card rounded-2xl border border-border p-5 text-left space-y-4">
            <h3 className="font-semibold text-foreground text-sm">Como instalar no iPhone:</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Share className="w-3.5 h-3.5 text-primary" />
                </div>
                <p className="text-sm text-muted-foreground">Toque no botão <strong className="text-foreground">Partilhar</strong> no Safari</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <ArrowDown className="w-3.5 h-3.5 text-primary" />
                </div>
                <p className="text-sm text-muted-foreground">Escolha <strong className="text-foreground">"Adicionar ao Ecrã Inicial"</strong></p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5 text-primary" />
                </div>
                <p className="text-sm text-muted-foreground">Toque em <strong className="text-foreground">"Adicionar"</strong></p>
              </div>
            </div>
          </div>
        ) : (
          <Button variant="hero" size="xl" className="w-full" onClick={handleInstall}>
            <Download className="w-5 h-5" />
            Instalar Aplicação
          </Button>
        )}

        <div className="grid grid-cols-3 gap-3 pt-2">
          {[
            { icon: Smartphone, label: 'Offline' },
            { icon: Download, label: 'Leve' },
            { icon: Check, label: 'Gratuito' },
          ].map((item, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-card border border-border/50">
              <item.icon className="w-5 h-5 text-primary" />
              <span className="text-xs text-muted-foreground">{item.label}</span>
            </div>
          ))}
        </div>

        <a href="/" className="text-sm text-primary font-medium hover:underline inline-block mt-4">
          ← Voltar ao início
        </a>
      </div>
    </div>
  );
};

export default InstallApp;
