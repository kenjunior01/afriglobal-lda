import { useState } from 'react';
import { Sparkles, ArrowUp, Loader2, AlertTriangle, MessageCircle, RotateCcw } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { useLang } from '@/contexts/LanguageContext';
import { calculatePrice, cargoTypes, routes, type CargoType, type Route } from '@/data/pricingData';
import { whatsappLink } from '@/config/company';
import { cargoIcons } from '@/data/cargoGuide';

type Result = { route: Route | null; destination: string; cargo_type: CargoType; weight: number; weight_estimated: boolean; is_document: boolean; summary: string; warnings: string[] };

const L = {
  pt: { ph: 'Ex: 30kg de tinta para Tete', examples: ['20 caixas de roupa para Beira', 'Documentos urgentes para Pemba', 'Gás de cozinha para Quelimane'], est: 'Preço estimado', iva: 'IVA incluído', send: 'Pedir pelo WhatsApp', noRoute: 'Ainda não temos rota fixa para este destino. Fale connosco.', err: 'Não consegui perceber. Tente outra vez.', estW: 'peso estimado' },
  en: { ph: 'E.g. 30kg of paint to Tete', examples: ['20 boxes of clothes to Beira', 'Urgent documents to Pemba', 'Cooking gas to Quelimane'], est: 'Estimated price', iva: 'VAT included', send: 'Book on WhatsApp', noRoute: 'No fixed route to this destination yet. Talk to us.', err: "Couldn't understand. Try again.", estW: 'estimated weight' },
};

const SmartAssistant = () => {
  const { lang } = useLang();
  const c = L[lang];
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [res, setRes] = useState<Result | null>(null);
  const [err, setErr] = useState('');

  const ask = async (q: string) => {
    if (q.trim().length < 3) return;
    setText(q); setLoading(true); setErr(''); setRes(null);
    const { data, error } = await supabase.functions.invoke('cargo-assistant', { body: { text: q, lang } });
    setLoading(false);
    if (error || !data || data.error) return setErr(c.err);
    setRes(data);
  };

  const price = res?.route ? calculatePrice(res.route, res.cargo_type, Math.max(1, Math.round(res.weight)), res.is_document) : null;
  const cargo = res && cargoTypes.find((x) => x.id === res.cargo_type);
  const Icon = res ? cargoIcons[res.cargo_type] : Sparkles;

  const msg = res ? `Olá Afri Global! Pedido de envio:\n• Destino: ${res.destination}\n• Carga: ${cargo?.name}\n• Peso: ${res.weight} kg${res.is_document ? ' (documentos)' : ''}\n${price?.total ? `• Estimativa: ${price.total.toLocaleString('pt-MZ')} MZN\n` : ''}• Pedido: "${text}"` : '';

  return (
    <div className="rounded-3xl bg-card/95 backdrop-blur-xl border border-border/60 shadow-2xl p-3">
      <form onSubmit={(e) => { e.preventDefault(); ask(text); }} className="flex items-center gap-2">
        <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0">
          <Sparkles className="w-4 h-4 text-primary-foreground" />
        </div>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder={c.ph} maxLength={300}
          className="flex-1 bg-transparent outline-none text-sm text-foreground min-w-0" />
        <Button type="submit" size="icon" className="rounded-full h-9 w-9 flex-shrink-0" disabled={loading} aria-label="OK">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowUp className="w-4 h-4" />}
        </Button>
      </form>

      {!res && !loading && (
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar mt-2.5">
          {c.examples.map((e) => (
            <button key={e} onClick={() => ask(e)} className="flex-shrink-0 px-3 py-1.5 rounded-full bg-muted text-[11px] text-foreground hover:bg-primary/10">{e}</button>
          ))}
        </div>
      )}
      {err && <p className="text-xs text-destructive mt-2 px-1">{err}</p>}

      {res && (
        <div className="mt-3 space-y-3 animate-in fade-in slide-in-from-bottom-2">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-muted/60">
            <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center"><Icon className="w-5 h-5 text-primary" /></div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">Maputo → {res.destination}</p>
              <p className="text-[11px] text-muted-foreground">{cargo?.name} · {res.weight} kg{res.weight_estimated ? ` (${c.estW})` : ''}</p>
            </div>
            <button onClick={() => { setRes(null); setText(''); }} aria-label="Reset"><RotateCcw className="w-4 h-4 text-muted-foreground" /></button>
          </div>

          {price?.total ? (
            <div className="flex items-end justify-between px-1">
              <div>
                <p className="text-[11px] text-muted-foreground">{c.est}</p>
                <p className="font-display text-3xl font-bold text-foreground">{price.total.toLocaleString('pt-MZ')} <span className="text-base">MZN</span></p>
              </div>
              <p className="text-[10px] text-muted-foreground">{c.iva}</p>
            </div>
          ) : <p className="text-xs text-muted-foreground px-1">{res.route ? price?.breakdown : c.noRoute}</p>}

          {res.warnings?.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {res.warnings.map((w) => <span key={w} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-accent/15 text-[11px] text-foreground"><AlertTriangle className="w-3 h-3 text-accent" />{w}</span>)}
            </div>
          )}

          <Button variant="whatsapp" className="w-full rounded-full h-11" onClick={() => window.open(whatsappLink(msg), '_blank')}>
            <MessageCircle className="w-4 h-4 mr-2" /> {c.send}
          </Button>
        </div>
      )}
    </div>
  );
};

export default SmartAssistant;
