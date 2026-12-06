import { Package, Boxes, Truck, Warehouse, Navigation, CheckCircle2, Clock, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import OrderTrackingNotice from './OrderTrackingNotice';
import { trackingFlows, trackingLabel, journeyPosition, type TrackingKind } from '@/lib/tracking-journey';

export type JourneyEvent = { id: string; status: string; created_at: string; description?: string | null; location?: string | null };
export type JourneyItem = { id: string; code: string; status: string; origin?: string | null; destination: string; updatedAt?: string; tripId?: string; details?: { label: string; value: string }[] };
const icons = [Package, Boxes, Truck, Warehouse, Navigation, CheckCircle2];
export default function TrackingJourney({ item, kind = 'shipment', english = false, events = [] }: { item: JourneyItem; kind?: TrackingKind; english?: boolean; events?: JourneyEvent[] }) {
  const { index, progress, exceptional } = journeyPosition(kind, item.status);
  return <div className="space-y-4">
    <OrderTrackingNotice english={english} />
    <div className="tracking-journey overflow-hidden rounded-lg border border-border bg-card/90">
      <div className="tracking-journey-header p-4 sm:p-5 text-primary-foreground">
        <div className="flex flex-wrap items-center justify-between gap-2"><span className="min-w-0 break-all font-mono text-sm">{item.code}</span><div className="flex flex-wrap items-center gap-2"><span className="text-xs">{english ? 'Order status' : 'Estado da encomenda'}</span><Badge className="bg-background/20 text-primary-foreground border-0 hover:bg-background/20">{trackingLabel(item.status, english)}</Badge></div></div>
        <div className="mt-5 grid grid-cols-[minmax(0,1fr)_minmax(48px,.6fr)_minmax(0,1fr)] items-center gap-3">
          <div className="min-w-0"><p className="text-[10px] uppercase opacity-80">{english ? 'Origin' : 'Origem'}</p><p className="break-words font-display text-lg font-bold">{item.origin || (english ? 'Not recorded' : 'Não registada')}</p></div>
          <div className="relative h-8" aria-hidden="true"><div className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-primary-foreground/40" />{!exceptional && <div className="tracking-route-marker absolute top-1" style={{ left: `calc(${progress}% - 12px)` }}><Truck className="h-6 w-6" /></div>}</div>
          <div className="min-w-0 text-right"><p className="text-[10px] uppercase opacity-80">{english ? 'Destination' : 'Destino'}</p><p className="break-words font-display text-lg font-bold">{item.destination}</p></div>
        </div>
      </div>
      <div className="p-4 sm:p-5">
        <ol className="grid grid-cols-3 gap-x-2 gap-y-4 sm:flex sm:justify-between" aria-label={english ? 'Shipment stages' : 'Etapas da encomenda'}>
          {trackingFlows[kind].map((status, i) => { const Icon = status === 'delivered' ? CheckCircle2 : icons[Math.min(i, icons.length - 1)]; return <li key={status} aria-current={i === index ? 'step' : undefined} className="flex min-w-0 flex-1 flex-col items-center gap-2"><span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${i <= index ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'} ${i === index ? 'ring-4 ring-primary/20' : ''}`}><Icon className="h-4 w-4" /></span><span className="text-center text-[10px] leading-snug">{trackingLabel(status, english)}</span></li>; })}
        </ol>
        {item.updatedAt && <p className="mt-5 flex items-center gap-2 text-xs text-muted-foreground"><Clock className="h-3.5 w-3.5 shrink-0" />{english ? 'Last update' : 'Última atualização'}: {new Date(item.updatedAt).toLocaleString(english ? 'en-GB' : 'pt-MZ', { dateStyle: 'medium', timeStyle: 'short' })}</p>}
        {!!item.details?.length && <dl className="mt-4 grid grid-cols-2 gap-2">{item.details.map(detail => <div key={detail.label} className="rounded-md bg-muted/60 px-3 py-2"><dt className="text-[10px] text-muted-foreground">{detail.label}</dt><dd className="break-words text-sm font-medium">{detail.value}</dd></div>)}</dl>}
      </div>
    </div>
    {!!events.length && <div className="border-t border-border pt-4"><h3 className="mb-4 flex items-center gap-2 font-display font-semibold"><Clock className="h-4 w-4 text-secondary" />{english ? 'History' : 'Histórico'}</h3><ol className="ml-2 space-y-5 border-l-2 border-border">{events.map(event => <li key={event.id} className="relative pl-5"><span className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-primary" /><p className="text-sm font-semibold">{trackingLabel(event.status, english)}</p>{event.description && <p className="mt-1 break-words text-xs text-muted-foreground">{event.description}</p>}<div className="mt-1 flex flex-wrap gap-2 text-[11px] text-muted-foreground">{event.location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{event.location}</span>}<time>{new Date(event.created_at).toLocaleString(english ? 'en-GB' : 'pt-MZ')}</time></div></li>)}</ol></div>}
  </div>;
}