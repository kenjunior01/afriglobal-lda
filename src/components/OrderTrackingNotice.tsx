import { Info } from 'lucide-react';

export default function OrderTrackingNotice({ english = false }: { english?: boolean }) {
  return <aside className="flex gap-2 border-l-2 border-primary pl-3 text-xs text-muted-foreground"><Info className="h-4 w-4 shrink-0 text-primary" /><p>{english ? 'Order status reflects recorded updates, not the shopper’s GPS location. Flight and vessel lookups do not prove your cargo is aboard and do not change the order status.' : 'O estado da encomenda corresponde às atualizações registadas, não à localização GPS do shopper. Consultas de voos e navios não comprovam que a sua carga está a bordo nem alteram o estado da encomenda.'}</p></aside>;
}