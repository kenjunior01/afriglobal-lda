import { useEffect, useState } from 'react';
import { Radar, RefreshCw, Search } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import DashboardReveal from './DashboardReveal';
import TrackingJourney, { type JourneyItem, type JourneyEvent } from './TrackingJourney';
import OrderConversationButton from './OrderConversationButton';
import TripLocationConfirmation from './TripLocationConfirmation';
import type { TrackingKind } from '@/lib/tracking-journey';

/** Only selects from records already loaded and authorized by the parent panel. */
export default function DashboardTracking({ items, kind = 'shipment', loading = false }: { items: JourneyItem[]; kind?: TrackingKind; loading?: boolean }) {
  const { user } = useAuth();
  const { lang } = useLang();
  const english = lang === 'en';
  const [query, setQuery] = useState('');
  const [selection, setSelection] = useState('');
  const [events, setEvents] = useState<JourneyEvent[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const filtered = items.filter(item => `${item.code} ${item.origin || ''} ${item.destination}`.toLowerCase().includes(query.toLowerCase()));
  const item = filtered.find(item => item.id === selection) || filtered[0];
  useEffect(() => { setSelection(''); setQuery(''); }, [user?.id]);
  useEffect(() => {
    let cancelled = false;
    setEvents([]); setError(false); setBusy(false);
    if (!item || kind !== 'shipment' || !user) return;
    setBusy(true);
    supabase.from('shipment_events').select('*').eq('shipment_id', item.id).order('created_at', { ascending: false }).then(result => {
      if (cancelled) return;
      setEvents(result.data || []); setError(!!result.error); setBusy(false);
    });
    return () => { cancelled = true; };
  }, [user?.id, item?.id, item?.updatedAt, kind, retry]);
  return <DashboardReveal className="dashboard-tracking space-y-4 border-b border-border pb-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="flex items-center gap-2 font-display text-xl font-bold"><Radar className="h-5 w-5 text-primary" />{english ? 'Track your orders' : 'Acompanhar encomendas'}</h2><span className="text-xs text-muted-foreground">{english ? 'Recorded shipment updates' : 'Atualizações registadas das encomendas'}</span></div>
    {loading ? <Skeleton className="h-64 w-full" /> : !items.length ? <p className="py-4 text-sm text-muted-foreground">{english ? 'No orders to track yet.' : 'Ainda sem encomendas para acompanhar.'}</p> : <>
      <div className="grid gap-3 sm:grid-cols-2"><div className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input className="pl-9" value={query} onChange={e => setQuery(e.target.value)} aria-label={english ? 'Search your orders' : 'Pesquisar encomendas'} placeholder={english ? 'Code or destination' : 'Código ou destino'} /></div>{item && <Select value={item.id} onValueChange={setSelection}><SelectTrigger className="min-w-0" aria-label={english ? 'Select order' : 'Selecionar encomenda'}><SelectValue /></SelectTrigger><SelectContent>{filtered.map(entry => <SelectItem key={entry.id} value={entry.id}>{entry.code} · {entry.destination}</SelectItem>)}</SelectContent></Select>}</div>
      {item ? <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_auto]"><div className="min-w-0 space-y-4">{kind === 'shopper' && <TripLocationConfirmation tripId={item.tripId} english={english} />}<TrackingJourney item={item} kind={kind} english={english} events={events} />{busy && <Skeleton className="mt-4 h-12 w-full" />}{error && <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground"><span>{english ? 'History could not be loaded.' : 'Não foi possível carregar o histórico.'}</span><Button variant="outline" size="icon" aria-label={english ? 'Retry history' : 'Tentar histórico novamente'} onClick={() => setRetry(value => value + 1)}><RefreshCw className="h-4 w-4" /></Button></div>}</div><div><OrderConversationButton kind={kind} reference={item.id} title={item.code} /></div></div> : <p className="text-sm text-muted-foreground">{english ? 'No matching orders.' : 'Nenhuma encomenda encontrada.'}</p>}
    </>}
  </DashboardReveal>;
}