import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BarChart3, Download } from 'lucide-react';
import type { Tables } from '@/integrations/supabase/types';

type Shipment = Tables<'shipments'>;

const countBy = (list: Shipment[], key: (s: Shipment) => string) => {
  const m: Record<string, number> = {};
  list.forEach(s => { const k = key(s); m[k] = (m[k] || 0) + 1; });
  return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 6);
};

const Bars = ({ title, rows }: { title: string; rows: [string, number][] }) => {
  const max = Math.max(1, ...rows.map(r => r[1]));
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-foreground">{title}</p>
      {rows.length === 0 && <p className="text-xs text-muted-foreground">Sem dados.</p>}
      {rows.map(([l, v]) => (
        <div key={l} className="text-xs">
          <div className="flex justify-between text-muted-foreground"><span className="truncate">{l}</span><span>{v}</span></div>
          <div className="h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-primary" style={{ width: `${(v / max) * 100}%` }} /></div>
        </div>
      ))}
    </div>
  );
};

const AdminReports = ({ shipments }: { shipments: Shipment[] }) => {
  const now = Date.now();
  const late = shipments.filter(s => s.estimated_delivery && !['delivered', 'returned'].includes(s.status) && new Date(s.estimated_delivery).getTime() < now).length;
  const kg = shipments.reduce((a, s) => a + Number(s.weight || 0), 0);
  const last30 = shipments.filter(s => now - new Date(s.created_at).getTime() < 30 * 864e5).length;

  const exportCsv = () => {
    const head = ['codigo', 'origem', 'destino', 'carga', 'peso', 'estado', 'remetente', 'destinatario', 'criado'];
    const rows = shipments.map(s => [s.tracking_code, s.origin, s.destination, s.cargo_type, s.weight ?? '', s.status, s.sender_name, s.receiver_name, s.created_at]);
    const csv = [head, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `envios-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="text-base flex items-center gap-2"><BarChart3 className="w-4 h-4" /> Relatórios</CardTitle>
        <Button size="sm" variant="outline" onClick={exportCsv}><Download className="w-4 h-4 mr-1" /> Exportar</Button>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-3 gap-3 text-center">
          <div><p className="text-xl font-bold text-foreground">{last30}</p><p className="text-xs text-muted-foreground">Últimos 30 dias</p></div>
          <div><p className="text-xl font-bold text-foreground">{kg.toLocaleString('pt-MZ')} kg</p><p className="text-xs text-muted-foreground">Peso total</p></div>
          <div><p className={`text-xl font-bold ${late ? 'text-destructive' : 'text-foreground'}`}>{late}</p><p className="text-xs text-muted-foreground">Atrasados</p></div>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Bars title="Rotas mais usadas" rows={countBy(shipments, s => `${s.origin} → ${s.destination}`)} />
          <Bars title="Tipos de carga" rows={countBy(shipments, s => s.cargo_type)} />
        </div>
      </CardContent>
    </Card>
  );
};

export default AdminReports;
