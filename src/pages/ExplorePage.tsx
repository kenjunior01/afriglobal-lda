import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightLeft, Route, Plane, Ship, Search, ExternalLink, Loader2, Info } from 'lucide-react';
import PageShell from '@/components/PageShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { currencies, routeCities, convertAmount, vesselSearchUrl, formatTransportTime } from '@/lib/transport';
import { FunctionsHttpError } from '@supabase/supabase-js';
import OrderTrackingNotice from '@/components/OrderTrackingNotice';

type CurrencyResult = { rate: number; date: string | null; fetchedAt: string; sameCurrency?: boolean };
type RouteResult = { distanceKm: number; durationMinutes: number; fetchedAt: string; mapDate: string | null };
type Flight = { number: string; date: string; status: string; airline: string; departure: string; departureCode: string; arrival: string; arrivalCode: string; scheduledDeparture: string; estimatedArrival: string; lastUpdated: string | null; delay: number | null };
type FlightResult = { fetchedAt: string; flights: Flight[] };

const SelectField = ({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: readonly string[] }) => (
  <div className="space-y-2"><Label>{label}</Label><Select value={value} onValueChange={onChange}><SelectTrigger aria-label={label}><SelectValue /></SelectTrigger><SelectContent>{options.map(option => <SelectItem key={option} value={option}>{option}</SelectItem>)}</SelectContent></Select></div>
);

const ExplorePage = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState('currency');
  const [base, setBase] = useState('USD');
  const [quote, setQuote] = useState('MZN');
  const [amount, setAmount] = useState('100');
  const [from, setFrom] = useState('Maputo');
  const [to, setTo] = useState('Beira');
  const [number, setNumber] = useState('');
  const [vessel, setVessel] = useState('');
  const [fx, setFx] = useState<CurrencyResult | null>(null);
  const [route, setRoute] = useState<RouteResult | null>(null);
  const [flight, setFlight] = useState<FlightResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');


  async function query(body: object, save: (value: any) => void) {
    setBusy(true); setError(''); save(null);
    try {
      const { data, error: failure } = await supabase.functions.invoke('transport-info', { body });
      if (failure) {
        if (failure instanceof FunctionsHttpError) {
          const status = failure.context.status;
          throw new Error(status === 401 ? 'Entre na sua conta para consultar rotas e voos.' : status === 404 ? 'Não foram encontrados dados para esta consulta. Confirme os dados introduzidos.' : status === 400 ? 'Confirme os dados introduzidos e tente novamente.' : 'Consulta temporariamente indisponível. Tente novamente mais tarde.');
        }
        throw new Error('Não foi possível contactar o serviço.');
      }
      save(data);
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Consulta indisponível.'); }
    finally { setBusy(false); }
  }
  const authenticate = !user && (tab === 'route' || tab === 'flight');
  const loadingIcon = busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />;
  const stamp = (value: string) => <p className="text-xs text-muted-foreground">Consultado: {formatTransportTime(value)} · Hora de Maputo</p>;
  const cityNames = routeCities.map(city => city.name);

  return <PageShell title="Câmbio e transportes">
    <section className="border-b border-border bg-primary/5">
      <div className="container mx-auto max-w-5xl px-4 py-8 space-y-3">
        <p className="text-sm font-medium text-secondary">AfriGlobal · Conexões internacionais</p>
        <h2 className="text-3xl font-display font-bold text-foreground">Câmbio, rotas, voos e navios</h2>
        <p className="text-sm text-muted-foreground">Moçambique · China · Portugal · África do Sul · Brasil · Turquia · Outros destinos</p>
        <div className="flex gap-2 text-sm text-foreground"><Info className="h-5 w-5 shrink-0 text-secondary" /><p>Informação de transporte, não rastreio da sua encomenda. A posição de um avião ou navio não comprova que a carga está a bordo.</p></div>
      </div>
    </section>
    <div className="container mx-auto max-w-5xl px-4 py-6">
      <Tabs value={tab} onValueChange={value => { setTab(value); setError(''); }}>
        <TabsList className="grid w-full grid-cols-4 h-12">
          <TabsTrigger value="currency" className="gap-1"><ArrowRightLeft className="h-4 w-4" />Câmbio</TabsTrigger>
          <TabsTrigger value="route" className="gap-1"><Route className="h-4 w-4" />Rotas</TabsTrigger>
          <TabsTrigger value="flight" className="gap-1"><Plane className="h-4 w-4" />Voos</TabsTrigger>
          <TabsTrigger value="vessel" className="gap-1"><Ship className="h-4 w-4" />Navios</TabsTrigger>
        </TabsList>
        {authenticate && <div className="my-5 flex items-center gap-3 border-l-2 border-primary pl-3 text-sm"><p>Entre na sua conta para consultar rotas e voos.</p><Button asChild size="sm"><Link to="/auth">Entrar</Link></Button></div>}
        {error && <p role="alert" className="my-4 text-sm text-destructive">{error}</p>}
        <TabsContent value="currency" className="mt-6 space-y-6">
          <form className="grid gap-4 sm:grid-cols-4 items-end" onSubmit={event => { event.preventDefault(); query({ action: 'currency', base, quote }, setFx); }}>
            <div className="space-y-2"><Label htmlFor="fx-amount">Montante</Label><Input id="fx-amount" type="number" min="0" step="0.01" required value={amount} onChange={event => setAmount(event.target.value)} /></div>
            <SelectField label="De moeda" value={base} onChange={value => { setBase(value); setFx(null); }} options={currencies} />
            <SelectField label="Para moeda" value={quote} onChange={value => { setQuote(value); setFx(null); }} options={currencies} />
            <Button disabled={busy} type="submit" className="gap-2">{loadingIcon}Converter</Button>
          </form>
          {fx && <div className="border-l-4 border-primary pl-5 space-y-2"><p className="text-3xl font-display font-bold text-primary">{convertAmount(Number(amount), fx.rate).toLocaleString('pt-MZ', { maximumFractionDigits: 2 })} {quote}</p><p className="text-sm">1 {base} = {fx.rate} {quote}</p><p className="text-sm">Data da taxa: {fx.date || 'Mesma moeda'}</p>{stamp(fx.fetchedAt)}</div>}
          <p className="text-sm text-muted-foreground">Taxas de referência. Bancos e pagamentos podem aplicar taxas e comissões diferentes.</p>
        </TabsContent>
        <TabsContent value="route" className="mt-6 space-y-6">
          <form className="grid gap-4 sm:grid-cols-3 items-end" onSubmit={event => { event.preventDefault(); const origin = routeCities.find(city => city.name === from); const destination = routeCities.find(city => city.name === to); if (!origin || !destination) return; query({ action: 'route', from: origin.coordinates, to: destination.coordinates }, setRoute); }}>
            <SelectField label="Origem" value={from} onChange={value => { setFrom(value); setRoute(null); }} options={cityNames} />
            <SelectField label="Destino" value={to} onChange={value => { setTo(value); setRoute(null); }} options={cityNames} />
            <Button type="submit" disabled={busy || !user || from === to} className="gap-2">{loadingIcon}Verificar rota</Button>
          </form>
          {route && <div className="border-l-4 border-primary pl-5 space-y-2"><p className="text-xl font-bold">{from} → {to}</p><p>{route.distanceKm.toFixed(1)} km · {(route.durationMinutes / 60).toFixed(1)} h estimadas</p>{stamp(route.fetchedAt)}</div>}
          <p className="text-sm text-muted-foreground">Percurso estimado entre centros das cidades para automóveis. Não confirma condições da estrada, trânsito ou adequação a camiões; não é uma cotação de frete.</p>
          <a className="text-xs text-muted-foreground underline" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a>
        </TabsContent>
        <TabsContent value="flight" className="mt-6 space-y-6">
          <OrderTrackingNotice />
          <form className="flex flex-col sm:flex-row gap-4 items-end" onSubmit={event => { event.preventDefault(); query({ action: 'flight', number: number.replace(/\s/g, '').toUpperCase() }, setFlight); }}>
            <div className="space-y-2 w-full"><Label htmlFor="flight-number">Número de voo (IATA)</Label><Input id="flight-number" required maxLength={8} placeholder="Ex.: TK38" value={number} onChange={event => { setNumber(event.target.value); setFlight(null); }} /></div>
            <Button disabled={busy || !user} type="submit" className="gap-2 shrink-0">{loadingIcon}Consultar voo</Button>
          </form>
          {flight && <div className="space-y-4">{stamp(flight.fetchedAt)}{flight.flights.length === 0 ? <p className="text-muted-foreground">Nenhum voo devolvido. Confirme o número; ausência de dados não significa voo cancelado.</p> : flight.flights.map((item, index) => <article key={`${item.number}-${item.date}-${index}`} className="rounded-lg border border-border p-4 space-y-2"><div className="flex flex-wrap justify-between gap-2"><h3 className="font-bold">{item.number} · {item.airline}</h3><span className="text-sm text-primary">{({ scheduled: 'Agendado', active: 'Em voo', landed: 'Aterrou', cancelled: 'Cancelado', incident: 'Incidente', diverted: 'Desviado' } as Record<string, string>)[item.status] || item.status}</span></div><p className="text-sm">{item.departure} ({item.departureCode}) → {item.arrival} ({item.arrivalCode})</p><p className="text-sm">Partida prevista: {formatTransportTime(item.scheduledDeparture)}</p><p className="text-sm">Chegada estimada: {formatTransportTime(item.estimatedArrival)}</p><p className="text-xs text-muted-foreground">Última atualização: {formatTransportTime(item.lastUpdated)}</p></article>)}</div>}
          <p className="text-sm text-muted-foreground">A disponibilidade varia por voo e aeroporto. Pode haver atrasos nas informações; a hora da consulta pode diferir da última atualização do voo.</p>
        </TabsContent>
        <TabsContent value="vessel" className="mt-6 space-y-6">
          <OrderTrackingNotice />
          <form className="flex flex-col sm:flex-row gap-4 items-end" onSubmit={event => { event.preventDefault(); try { const url = vesselSearchUrl(vessel); setError(''); window.open(url, '_blank', 'noopener,noreferrer'); } catch { setError('Introduza um IMO de 7 dígitos ou MMSI de 9 dígitos.'); } }}>
            <div className="space-y-2 w-full"><Label htmlFor="vessel-id">Identificação do navio — IMO ou MMSI</Label><Input id="vessel-id" inputMode="numeric" required maxLength={9} placeholder="IMO: 9175717" value={vessel} onChange={event => setVessel(event.target.value)} /></div>
            <Button type="submit" className="gap-2 shrink-0"><ExternalLink className="h-4 w-4" />Consulta externa</Button>
          </form>
          <p className="text-sm text-muted-foreground">A consulta abre uma página externa. Confirme a última atualização no resultado; a disponibilidade da localização varia por região e em mar aberto.</p>

        </TabsContent>
      </Tabs>
    </div>
  </PageShell>;
};
export default ExplorePage;
