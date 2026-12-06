import { useEffect, useState } from 'react';
import { MapPin, TriangleAlert } from 'lucide-react';
import { formatLocationTime, locationFreshness, type ConfirmedLocation } from '@/lib/location-confirmation';

export default function LocationConfirmation({ location, english = false, loading = false, error = false }: { location?: ConfirmedLocation | null; english?: boolean; loading?: boolean; error?: boolean }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const refresh = () => setNow(Date.now());
    const timer = window.setInterval(refresh, 30000);
    window.addEventListener('focus', refresh);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', refresh); };
  }, []);
  const freshness = locationFreshness(location?.checked_at, now);
  const place = location ? [location.city, location.country_name].filter(Boolean).join(', ') : '';
  const date = location ? formatLocationTime(location.checked_at, english) : null;
  return <section aria-label={english ? 'Last confirmed location' : 'Última localização confirmada'} className="min-w-0 space-y-2 border-l-2 border-secondary pl-3 text-xs text-foreground">
    <h3 className="flex items-center gap-1.5 font-semibold"><MapPin className="h-4 w-4 shrink-0 text-secondary" />{english ? 'Last confirmed location' : 'Última localização confirmada'}</h3>
    {loading ? <p className="text-muted-foreground">{english ? 'Loading confirmation…' : 'A carregar confirmação…'}</p> : error ? <p className="text-muted-foreground">{english ? 'Could not load the location confirmation.' : 'Não foi possível carregar a confirmação de localização.'}</p> : !location ? <p className="text-muted-foreground">{english ? 'No location confirmation recorded.' : 'Ainda sem confirmação de localização registada.'}</p> : <>
      <p className="break-words">{place || (english ? 'Location not recorded' : 'Local não registado')} · {english ? 'approximate area' : 'zona aproximada'}</p>
      {date && <p><time dateTime={location.checked_at}>{date}</time> · {english ? 'Maputo time (UTC+2)' : 'Hora de Maputo (UTC+2)'}</p>}
      {(freshness === 'stale' || freshness === 'invalid') && <p role="status" className="flex items-start gap-1.5 font-medium text-destructive"><TriangleAlert className="h-4 w-4 shrink-0" />{freshness === 'stale' ? (english ? 'Outdated confirmation — 24 hours or more. The person may have moved.' : 'Localização desatualizada — confirmação com 24 horas ou mais. A pessoa pode ter mudado de local.') : (english ? 'Confirmation time unavailable or inconsistent; current location unknown.' : 'Hora da confirmação indisponível ou inconsistente; localização atual desconhecida.')}</p>}
    </>}
    <p className="text-muted-foreground">{english ? 'Not live GPS. This does not confirm the current location or order status.' : 'Não é GPS em tempo real. Não confirma a localização atual nem o estado da encomenda.'}</p>
  </section>;
}