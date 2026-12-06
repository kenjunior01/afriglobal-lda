import { useEffect, useRef, useState } from 'react';
import { useWebMCP } from 'use-webmcp-tool';
import { runWebMCPTool } from '@/lib/webmcp-telemetry';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, Search, Package, MapPin, Clock, CheckCircle2, Boxes, Truck, Warehouse, Navigation, Radar, Loader2, MessageCircle } from 'lucide-react';
import PanelBackground from '@/components/PanelBackground';
import TrackingJourney from '@/components/TrackingJourney';
import { whatsappLink } from '@/config/company';

const statusOrder = ['pending', 'collected', 'in_transit', 'arrived_hub', 'out_for_delivery', 'delivered'] as const;
const statusLabels: Record<string, string> = {
  pending: 'Pendente',
  collected: 'Recolhido',
  in_transit: 'Em Trânsito',
  arrived_hub: 'No Hub',
  out_for_delivery: 'Em Entrega',
  delivered: 'Entregue',
  returned: 'Devolvido',
};

const TrackingPage = () => {
  const [code, setCode] = useState('');
  const [shipment, setShipment] = useState<any>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [searchError, setSearchError] = useState('');
  const requestId = useRef(0);
  const navigate = useNavigate();

  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get('code');
    if (c) { setCode(c); runSearch(c); }
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(code);
  };

  const runSearch = async (code: string) => {
    if (typeof code !== 'string' || !code.trim()) return null;
    setLoading(true);
    setSearched(true);
    setSearchError(''); setShipment(null); setEvents([]);
    const current = ++requestId.current;
    try {
      const { data, error } = await supabase.rpc('track_shipment', { _code: code.trim() });
      if (current !== requestId.current) return null;
      if (error) throw new Error('Não foi possível consultar o rastreio. Tente novamente.');
      const result = data as { shipment: any; events: any[] } | null;
      setShipment(result?.shipment || null); setEvents(result?.events || []);
      return result?.shipment ?? null;
    } catch {
      if (current === requestId.current) setSearchError('Não foi possível consultar o rastreio. Tente novamente.');
      return null;
    } finally {
      if (current === requestId.current) setLoading(false);
    }
  };

  useWebMCP({
    name: 'track_shipment',
    description: 'Search a tracking code on this page and show its status and timeline.',
    inputSchema: {
      type: 'object',
      properties: { code: { type: 'string', description: 'Tracking code, e.g. AG-2026-001.' } },
      required: ['code'],
    },
    execute: ({ code: c }: { code: string }) =>
      runWebMCPTool('track_shipment', async () => {
        if (typeof c !== 'string' || !c.trim()) throw new Error('Tracking code is required.');
        setCode(c);
        const s = await runSearch(c);
        return s ? `Shipment ${s.tracking_code ?? c}: status ${s.status}, ${s.origin} → ${s.destination}.` : 'No shipment found.';
      }),
  });

  const progressValue = shipment
    ? ((statusOrder.indexOf(shipment.status) + 1) / statusOrder.length) * 100
    : 0;

  const stepIdx = shipment ? statusOrder.indexOf(shipment.status) : -1;
  const stepIcons = [Package, Boxes, Truck, Warehouse, Navigation, CheckCircle2];
  const helpMsg = `Olá Afri Global! Preciso de ajuda com o rastreio${code ? ` do código ${code}` : ''}.`;

  return (
    <div className="relative isolate min-h-screen pb-24">
      <PanelBackground variant="driver" />
      <div className="container mx-auto px-4 py-6 max-w-2xl">
        <Button variant="ghost" onClick={() => navigate('/')} className="mb-2 -ml-2">
          <ArrowLeft className="w-4 h-4 mr-2" /> Voltar
        </Button>

        <div className="text-center mb-6">
          <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg">
            <Radar className="w-7 h-7 text-primary-foreground" />
          </div>
          <h1 className="font-display text-3xl font-bold text-foreground">Rastrear Encomenda</h1>
          <p className="text-sm text-muted-foreground mt-1">Consulte o estado e as atualizações registadas da sua carga.</p>
        </div>

        <form onSubmit={handleSearch} className="flex items-center gap-2 p-2 mb-6 rounded-full bg-card/90 backdrop-blur-xl border border-border shadow-xl">
          <Search className="w-5 h-5 text-muted-foreground ml-3 flex-shrink-0" />
          <Input
            placeholder="Código (ex: AG-2026-001)"
            value={code}
            onChange={e => setCode(e.target.value.toUpperCase())}
            aria-label="Código de rastreio"
            className="min-w-0 flex-1 border-0 bg-transparent shadow-none focus-visible:ring-0 text-base font-mono"
          />
          <Button type="submit" disabled={loading} className="shrink-0 rounded-full h-11 px-4 sm:px-6">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Rastrear'}
          </Button>
        </form>

        {loading && (
          <div className="space-y-3 animate-pulse">
            <div className="h-40 rounded-3xl bg-muted/70" /><div className="h-24 rounded-3xl bg-muted/50" />
          </div>
        )}

        {!searched && !loading && (
          <div className="grid grid-cols-3 gap-2 text-center">
            {[[Search, 'Insira o código'], [Radar, 'Veja o estado'], [MessageCircle, 'Fale connosco']].map(([I, t], i) => {
              const Ico = I as typeof Search;
              return (
                <div key={i} className="rounded-2xl bg-card/80 backdrop-blur border border-border p-3">
                  <Ico className="w-5 h-5 mx-auto text-primary mb-1.5" />
                  <p className="text-[11px] text-foreground font-medium">{t as string}</p>
                </div>
              );
            })}
          </div>
        )}

        {searchError && !loading && <div role="alert" className="space-y-3 border-l-2 border-destructive pl-3 text-sm text-foreground"><p>{searchError}</p><Button variant="outline" onClick={() => runSearch(code)}>Tentar novamente</Button></div>}
        {searched && !loading && !shipment && !searchError && (
          <div className="rounded-3xl bg-card/90 backdrop-blur border border-border p-6 text-center animate-in fade-in">
            <Package className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-foreground font-semibold">Encomenda não encontrada</p>
            <p className="text-muted-foreground text-sm mt-1">Confirme o código no seu recibo (formato AG-AAAA-000).</p>
            <Button variant="whatsapp" className="mt-4 rounded-full" onClick={() => window.open(whatsappLink(helpMsg), '_blank')}>
              <MessageCircle className="w-4 h-4 mr-2" /> Pedir ajuda
            </Button>
          </div>
        )}

        {shipment && !loading && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
            <TrackingJourney item={{ id: shipment.id || shipment.tracking_code, code: shipment.tracking_code, status: shipment.status, origin: shipment.origin, destination: shipment.destination, updatedAt: shipment.updated_at, details: [
              { label: 'Remetente', value: shipment.sender_name }, { label: 'Destinatário', value: shipment.receiver_name }, { label: 'Tipo', value: shipment.cargo_type }, ...(shipment.weight != null ? [{ label: 'Peso', value: `${shipment.weight} kg` }] : []),
            ].filter(detail => detail.value) }} events={events} />

            <Button variant="whatsapp" className="w-full rounded-full h-11" onClick={() => window.open(whatsappLink(helpMsg), '_blank')}>
              <MessageCircle className="w-4 h-4 mr-2" /> Dúvidas sobre esta encomenda
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackingPage;
