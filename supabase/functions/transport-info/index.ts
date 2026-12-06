import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';

const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
const currency = z.enum(['MZN', 'USD', 'CNY', 'EUR', 'ZAR', 'BRL', 'TRY']);
const coordinate = z.tuple([z.number().min(30).max(41), z.number().min(-27).max(-10)]);
const schema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('status') }),
  z.object({ action: z.literal('currency'), base: currency, quote: currency }),
  z.object({ action: z.literal('route'), from: coordinate, to: coordinate }),
  z.object({ action: z.literal('flight'), number: z.string().regex(/^[A-Z0-9]{2}\d{1,4}[A-Z]?$/) }),
]);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);
  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return reply({ error: 'Parâmetros inválidos.' }, 400);
    const input = parsed.data;
    if (input.action === 'status') return reply({ routes: Boolean(Deno.env.get('OPENROUTESERVICE_API_KEY')), flights: Boolean(Deno.env.get('AVIATIONSTACK_API_KEY')), maritime: 'external', checkedAt: new Date().toISOString() });
    if (input.action === 'currency') {
      if (input.base === input.quote) return reply({ rate: 1, date: null, source: 'Frankfurter', sameCurrency: true, fetchedAt: new Date().toISOString() });
      const response = await fetch(`https://api.frankfurter.dev/v2/rates?base=${input.base}&quotes=${input.quote}`, { signal: AbortSignal.timeout(15000) });
      if (!response.ok) return reply({ error: 'Frankfurter indisponível.', providerStatus: response.status }, 502);
      const rows = await response.json();
      const rate = rows.find((row: { quote: string }) => row.quote === input.quote);
      if (!rate || !Number.isFinite(rate.rate) || rate.rate <= 0) return reply({ error: 'Taxa não disponível para estas moedas.' }, 404);
      return reply({ ...rate, source: 'Frankfurter', fetchedAt: new Date().toISOString() });
    }
    // Paid/quota-based provider calls require a verified user session.
    const auth = req.headers.get('Authorization') || '';
    const client = createClient(Deno.env.get('SUPABASE_URL') || '', Deno.env.get('SUPABASE_ANON_KEY') || '');
    const { data: { user }, error } = await client.auth.getUser(auth.replace(/^Bearer\s+/i, ''));
    if (error || !user) return reply({ error: 'Entre na sua conta para consultar rotas e voos.' }, 401);
    if (input.action === 'route') {
      const key = Deno.env.get('OPENROUTESERVICE_API_KEY');
      if (!key) return reply({ error: 'OpenRouteService aguarda configuração.' }, 503);
      const response = await fetch('https://api.openrouteservice.org/v2/directions/driving-car/geojson', { method: 'POST', headers: { Authorization: key, 'Content-Type': 'application/json' }, body: JSON.stringify({ coordinates: [input.from, input.to] }), signal: AbortSignal.timeout(25000) });
      if (!response.ok) return reply({ error: 'Não foi possível confirmar esta rota. Verifique cobertura, quota e plano no OpenRouteService.', providerStatus: response.status }, 502);
      const result = await response.json();
      const feature = result.features?.[0];
      if (!feature?.properties?.summary) return reply({ error: 'Nenhum percurso disponível para estes pontos.' }, 404);
      return reply({ source: 'OpenRouteService', distanceKm: feature.properties.summary.distance / 1000, durationMinutes: feature.properties.summary.duration / 60, coordinates: feature.geometry?.coordinates, fetchedAt: new Date().toISOString(), mapDate: result.metadata?.engine?.graph_date ?? null });
    }
    const key = Deno.env.get('AVIATIONSTACK_API_KEY');
    if (!key) return reply({ error: 'Aviationstack aguarda configuração.' }, 503);
    const url = new URL('https://api.aviationstack.com/v1/flights');
    url.searchParams.set('access_key', key);
    url.searchParams.set('flight_iata', input.number);
    url.searchParams.set('limit', '10');
    const response = await fetch(url, { signal: AbortSignal.timeout(25000) });
    if (!response.ok) return reply({ error: 'Consulta de voo indisponível. Verifique o plano e quota Aviationstack.', providerStatus: response.status }, 502);
    const result = await response.json();
    if (result.error) return reply({ error: 'O fornecedor recusou a consulta. Verifique credenciais, quota, HTTPS e plano Aviationstack.', providerCode: result.error.code ?? null }, 502);
    return reply({ source: 'Aviationstack', fetchedAt: new Date().toISOString(), flights: (result.data || []).map((flight: any) => ({ number: flight.flight?.iata, date: flight.flight_date, status: flight.flight_status, airline: flight.airline?.name, departure: flight.departure?.airport, departureCode: flight.departure?.iata, arrival: flight.arrival?.airport, arrivalCode: flight.arrival?.iata, scheduledDeparture: flight.departure?.scheduled, estimatedArrival: flight.arrival?.estimated, delay: flight.departure?.delay, lastUpdated: flight.live?.updated ?? null })) });
  } catch {
    // Never log exception URLs: query strings can contain provider credentials.
    return reply({ error: 'Consulta indisponível ou tempo de resposta excedido. Tente novamente.' }, 502);
  }
});