import { Calculator, Radio, Globe2, AlertTriangle, Building2, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLang } from '@/contexts/LanguageContext';
import CargoGuide from '@/components/CargoGuide';

const mods = {
  pt: ['Cotar', 'Rastrear', 'Compras', 'Perigosa', 'Empresas', 'Guia'],
  en: ['Quote', 'Track', 'Shoppers', 'Dangerous', 'Business', 'Guide'],
};
const icons = [Calculator, Radio, Globe2, AlertTriangle, Building2, BookOpen];
const paths = ['/cotar', '/rastrear', '/compras', '/carga-perigosa', '/empresas'];
const tones = ['bg-primary/12 text-primary', 'bg-secondary/12 text-secondary', 'bg-accent/15 text-accent', 'bg-destructive/12 text-destructive'];

const CoreModules = () => {
  const { lang } = useLang();
  const navigate = useNavigate();
  return (
    <section className="py-5">
      <div className="container mx-auto px-4 max-w-2xl grid grid-cols-6 gap-1">
        {mods[lang].map((label, i) => {
          const Icon = icons[i];
          const tile = (
            <button key={label} onClick={i < 5 ? () => navigate(paths[i]) : undefined} className="group flex flex-col items-center gap-1">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-active:scale-90 ${tones[i % 4]}`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-medium text-foreground">{label}</span>
            </button>
          );
          return i === 5 ? <CargoGuide key={label} trigger={tile} /> : tile;
        })}
      </div>
    </section>
  );
};

export default CoreModules;
