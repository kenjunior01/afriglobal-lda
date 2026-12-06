import { useState, ReactNode } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';
import { cargoIcons, cargoGuide, type GuideItem } from '@/data/cargoGuide';
import { useLang } from '@/contexts/LanguageContext';
import type { CargoType } from '@/data/pricingData';

const L = {
  pt: { title: 'Que tipo de carga tem?', examples: 'Exemplos', tips: 'Antes de enviar', use: 'Usar este tipo' },
  en: { title: 'What are you shipping?', examples: 'Examples', tips: 'Before shipping', use: 'Use this type' },
};

export const GuideDetail = ({ item, onUse }: { item: GuideItem; onUse?: () => void }) => {
  const { lang } = useLang();
  const c = item[lang];
  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
      <p className="text-sm text-foreground">{c.what}</p>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">{L[lang].examples}</p>
        <div className="flex flex-wrap gap-1.5">
          {c.examples.map((e) => <span key={e} className="px-2.5 py-1 rounded-full bg-muted text-xs text-foreground">{e}</span>)}
        </div>
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">{L[lang].tips}</p>
        <ul className="space-y-1.5">
          {c.tips.map((tip) => <li key={tip} className="flex gap-2 text-sm text-foreground"><Check className="w-4 h-4 text-secondary flex-shrink-0 mt-0.5" />{tip}</li>)}
        </ul>
      </div>
      {onUse && <Button className="w-full rounded-full" onClick={onUse}>{L[lang].use}</Button>}
    </div>
  );
};

const CargoGuide = ({ trigger, onSelect, initial }: { trigger: ReactNode; onSelect?: (id: CargoType) => void; initial?: CargoType }) => {
  const { lang } = useLang();
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState<CargoType>(initial || 'carga_geral');
  const item = cargoGuide.find((g) => g.id === sel)!;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent side="bottom" className="rounded-t-3xl max-h-[88vh] overflow-y-auto">
        <SheetHeader><SheetTitle className="font-display text-left">{L[lang].title}</SheetTitle></SheetHeader>
        <div className="grid grid-cols-3 gap-2 my-4">
          {cargoGuide.map((g) => (
            <button key={g.id} onClick={() => setSel(g.id)}
              className={`rounded-2xl p-3 border text-center transition-all ${sel === g.id ? 'border-primary bg-primary/10 scale-[1.02]' : 'border-border'}`}>
              {(() => { const I = cargoIcons[g.id]; return <I className="w-6 h-6 text-primary mx-auto" />; })()}
              <p className="text-[11px] font-medium text-foreground mt-1 leading-tight">{g[lang].name}</p>
            </button>
          ))}
        </div>
        <GuideDetail key={sel} item={item} onUse={onSelect ? () => { onSelect(sel); setOpen(false); } : undefined} />
      </SheetContent>
    </Sheet>
  );
};

export default CargoGuide;
