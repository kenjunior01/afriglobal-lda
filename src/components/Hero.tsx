import { useEffect, useState } from 'react';
import { Radio, ShieldCheck, Lock, Sparkles } from 'lucide-react';
import { useLang } from '@/contexts/LanguageContext';
import SmartAssistant from '@/components/SmartAssistant';
import heroImg from '@/assets/hero-convoy.jpg';
import slideRoad from '@/assets/slide-road.jpg';
import slidePort from '@/assets/slide-port.jpg';
import slideWarehouse from '@/assets/slide-warehouse.jpg';

const copy = {
  pt: { title1: 'Diga o que envia.', title2: 'Nós tratamos do resto.', ai: 'Assistente inteligente', trust: ['Estado da encomenda', 'Carga licenciada', 'Dados protegidos'] },
  en: { title1: 'Tell us what you ship.', title2: "We'll handle the rest.", ai: 'Smart assistant', trust: ['Order status', 'Licensed cargo', 'Protected data'] },
};
const trustIcons = [Radio, ShieldCheck, Lock];

const slides = [heroImg, slideRoad, slidePort, slideWarehouse];

const Hero = () => {
  const { lang } = useLang();
  const c = copy[lang];
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % slides.length), 8000);
    return () => clearInterval(t);
  }, []);
  return (
    <section className="relative">
      <div className="relative h-[300px] md:h-[380px] overflow-hidden">
        {slides.map((src, i) => (
          <img key={src} src={src} alt="" width={1280} height={768} loading={i === 0 ? 'eager' : 'lazy'}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-[2500ms] ease-in-out ${i === idx ? 'opacity-100 animate-[heroZoom_30s_ease-in-out_infinite_alternate]' : 'opacity-0'}`} />
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-foreground/20 via-foreground/40 to-background" />
        <div className="absolute bottom-32 left-0 right-0 flex justify-center gap-1.5 z-[5]">
          {slides.map((_, i) => (
            <button key={i} aria-label={`Imagem ${i + 1}`} onClick={() => setIdx(i)}
              className={`h-1.5 rounded-full transition-all ${i === idx ? 'w-5 bg-primary' : 'w-1.5 bg-background/60'}`} />
          ))}
        </div>
        <div className="relative container mx-auto px-4 pt-6 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-background/15 backdrop-blur-md border border-background/25 mb-3">
            <Sparkles className="w-3 h-3 text-primary" />
            <span className="text-[11px] font-semibold text-background">{c.ai}</span>
          </div>
          <h1 className="font-display text-[2rem] md:text-5xl font-bold text-background leading-[1.05] drop-shadow-lg">
            {c.title1}<br /><span className="text-primary">{c.title2}</span>
          </h1>
        </div>
      </div>
      <div className="container mx-auto px-4 max-w-2xl -mt-28 relative z-10">
        <SmartAssistant />
        <div className="flex justify-center gap-4 mt-3">
          {c.trust.map((t, i) => { const I = trustIcons[i]; return (
            <span key={t} className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground"><I className="w-3 h-3 text-secondary" />{t}</span>
          ); })}
        </div>
      </div>
    </section>
  );
};

export default Hero;
