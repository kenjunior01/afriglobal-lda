import { useEnglishCopy } from '@/lib/english-copy';
import { useLang } from '@/contexts/LanguageContext';
import { useState } from 'react';
import { Calculator } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { customsRates, totalCost } from '@/data/shopperCost';

const CostCalculator = ({ feePerKg: fixedFee, kg: initKg, onChange }: { feePerKg?: number | null; kg?: number; onChange?: (v: { kg: number; insurance: boolean; total: number }) => void }) => {
  const tr = useEnglishCopy();
  const { lang } = useLang();
  const fmt = (n: number) => `${n.toLocaleString(lang === 'en' ? 'en-GB' : 'pt-MZ')} MZN`;
  const [product, setProduct] = useState('');
  const [kg, setKg] = useState(String(initKg ?? 1));
  const [fee, setFee] = useState(String(fixedFee ?? 600));
  const [rate, setRate] = useState<number>(0.075);
  const [insurance, setInsurance] = useState(false);
  const c = totalCost({ product: Number(product), kg: Number(kg), feePerKg: Number(fee), customsRate: rate, insurance });
  const emit = (patch: Partial<{ kg: string; insurance: boolean }>) => onChange?.({ kg: Number(patch.kg ?? kg), insurance: patch.insurance ?? insurance, total: c.total });

  return (
    <div className="rounded-3xl bg-card border border-border/60 p-4 space-y-3">
      <p className="font-display font-semibold text-foreground flex items-center gap-2"><Calculator className="w-4 h-4 text-primary" />{tr("Custo total estimado")}</p>
      <div className="grid grid-cols-3 gap-2 text-[11px] text-muted-foreground">
        <label>{tr("Produto (MZN)")}<Input type="number" min={0} inputMode="numeric" value={product} onChange={(e) => setProduct(e.target.value)} placeholder="0" /></label>
        <label>{tr('Peso (kg)')}<Input type="number" min={0.1} step={0.1} inputMode="decimal" value={kg} onChange={(e) => { setKg(e.target.value); emit({ kg: e.target.value }); }} /></label>
        <label>{tr("Taxa/kg")}<Input type="number" min={0} inputMode="numeric" value={fee} disabled={fixedFee != null} onChange={(e) => setFee(e.target.value)} /></label>
      </div>
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
        {customsRates.map((x) => (
          <button type="button" key={x.id} onClick={() => setRate(x.rate)} className={`px-3 py-1.5 rounded-full border text-[11px] whitespace-nowrap ${rate === x.rate ? 'border-primary bg-primary/10 text-primary' : 'border-border text-foreground'}`}>{tr(x.label)}</button>
        ))}
      </div>
      <label className="flex items-center gap-2 text-xs text-foreground"><Checkbox checked={insurance} onCheckedChange={(v) => { setInsurance(!!v); emit({ insurance: !!v }); }} />{tr("Seguro opcional (2% do produto)")}</label>
      <div className="rounded-2xl bg-muted/60 p-3 text-xs space-y-1">
        {[['Produto', c.product], ['Frete do shopper', c.freight], ['Alfândega (estim.)', c.customs], ['IVA 16%', c.vat], ['Seguro', c.insurance]].map(([k, v]) => (
          <div key={k as string} className="flex justify-between text-muted-foreground"><span>{tr(String(k))}</span><span>{fmt(v as number)}</span></div>
        ))}
        <div className="flex justify-between pt-1 border-t border-border font-bold text-foreground text-sm"><span>Total</span><span>{fmt(c.total)}</span></div>
      </div>
      <p className="text-[10px] text-muted-foreground">{tr("Taxas alfandegárias são estimativas; o valor final é definido pela Autoridade Tributária. Entrega nacional cotada à parte.")}</p>
    </div>
  );
};

export default CostCalculator;
