import PanelBackground from '@/components/PanelBackground';
import DashboardOverview from '@/components/DashboardOverview';
import DashboardTracking from '@/components/DashboardTracking';
import DashboardLoadState from '@/components/DashboardLoadState';
import { shipmentGroups } from '@/lib/dashboard-activity';
import OrderConversationButton from '@/components/OrderConversationButton';
import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Truck, MapPin, Phone, Navigation, PackageCheck } from 'lucide-react';
import type { Tables } from '@/integrations/supabase/types';

type Shipment = Tables<'shipments'>;
type Status = Shipment['status'];
const label: Record<string, string> = {
  pending: 'Pendente', collected: 'Recolhido', in_transit: 'Em trânsito', arrived_hub: 'No armazém',
  out_for_delivery: 'Saiu para entrega', delivered: 'Entregue', returned: 'Devolvido',
};
const next: Partial<Record<Status, Status>> = {
  pending: 'collected', collected: 'in_transit', in_transit: 'arrived_hub', arrived_hub: 'out_for_delivery', out_for_delivery: 'delivered',
};

const DriverDashboard = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [driver, setDriver] = useState<Tables<'drivers'> | null | undefined>(undefined);
  const [list, setList] = useState<Shipment[]>([]);
  const [loc, setLoc] = useState<Record<string, string>>({});
  const [tab, setTab] = useState<'active' | 'done'>('active');
  const [loadError, setLoadError] = useState('');
  const [updating, setUpdating] = useState<string | null>(null);
  const currentUser = useRef(user?.id); currentUser.current = user?.id;

  const load = async () => {
    if (!user) return;
    const owner = user.id; setLoadError('');
    const { data: d, error } = await supabase.from('drivers').select('*').eq('user_id', owner).maybeSingle();
    if (currentUser.current !== owner) return;
    if (error) return setLoadError('Não foi possível carregar o perfil de motorista.');
    setDriver(d);
    if (d) {
      const { data, error: shipmentError } = await supabase.from('shipments').select('*').eq('driver_id', d.id).order('updated_at', { ascending: false });
      if (currentUser.current !== owner) return;
      if (shipmentError) return setLoadError('Não foi possível carregar os envios atribuídos.');
      setList(data || []);
    }
  };
  useEffect(() => { if (!loading && !user) navigate('/auth'); }, [user, loading, navigate]);
  useEffect(() => { setDriver(undefined); setList([]); setLoc({}); setLoadError(''); load(); }, [user?.id]);

  const advance = async (s: Shipment, status: Status) => {
    if (updating) return;
    setUpdating(s.id);
    const { error } = await supabase.rpc('driver_update_status', { _shipment_id: s.id, _status: status, _location: loc[s.id] || '', _note: '' });
    setUpdating(null);
    if (error) return toast.error('Não foi possível atualizar');
    supabase.functions.invoke('whatsapp-notify', { body: { shipment_id: s.id } }).catch(() => {});
    toast.success(`${s.tracking_code}: ${label[status]}`);
    load();
  };

  if (loading || !user || driver === undefined || loadError) return <DashboardLoadState error={loadError} onRetry={load} />;

  const active = list.filter((s) => !['delivered', 'returned'].includes(s.status));
  const done = list.filter((s) => ['delivered', 'returned'].includes(s.status));
  const shown = tab === 'active' ? active : done;

  return (
    <div className="relative isolate min-h-screen pb-24"><PanelBackground variant="driver" />
      <Header />
      <main className="dashboard-page container mx-auto px-4 py-8 max-w-6xl space-y-6">
        {!driver ? (
          <Card><CardContent className="p-6 text-center space-y-2">
            <Truck className="w-10 h-10 mx-auto text-muted-foreground" />
            <p className="font-semibold text-foreground">Ainda não é motorista registado</p>
            <p className="text-sm text-muted-foreground">Peça à equipa Afri Global para associar a sua conta ({user?.email}) ao seu perfil de motorista.</p>
          </CardContent></Card>
        ) : (
          <>
            <DashboardOverview title={driver.full_name} subtitle={`${driver.vehicle || 'Viatura'} ${driver.plate || ''} · ${driver.active ? 'Ativo' : 'Inativo'}`} records={list} groups={shipmentGroups} />
            <DashboardTracking items={list.map(s => ({ id: s.id, code: s.tracking_code, status: s.status, origin: s.origin, destination: s.destination, updatedAt: s.updated_at }))} />
            <div className="flex gap-2" role="group" aria-label="Filtrar envios">
              <Button size="sm" aria-pressed={tab === 'active'} variant={tab === 'active' ? 'default' : 'outline'} onClick={() => setTab('active')}>Ativos ({active.length})</Button>
              <Button size="sm" aria-pressed={tab === 'done'} variant={tab === 'done' ? 'default' : 'outline'} onClick={() => setTab('done')}>Entregues / devolvidos ({done.length})</Button>
            </div>
            {shown.length === 0 && <p className="text-sm text-muted-foreground">Sem envios aqui.</p>}
            {shown.map((s) => {
              const n = next[s.status];
              return (
                <Card key={s.id}><CardContent className="p-4 space-y-3">
                  <div className="flex flex-wrap gap-2 items-center justify-between">
                    <span className="min-w-0 break-all font-mono font-semibold text-foreground">{s.tracking_code}</span>
                    <Badge variant="secondary">{label[s.status]}</Badge>
                  </div>
                  <p className="text-sm text-foreground flex items-center gap-1"><MapPin className="w-4 h-4 shrink-0 text-primary" /><span className="min-w-0 break-words">{s.origin} → {s.destination}</span></p>
                  <p className="text-xs text-muted-foreground">{s.cargo_type}{s.weight ? ` · ${s.weight} kg` : ''} · Para: {s.receiver_name}</p>
                  <OrderConversationButton kind="shipment" reference={s.id} title={s.tracking_code} />
                  {n && (
                    <>
                      <div className="flex gap-2">
                        <a href={`tel:${s.receiver_phone}`} className="flex-1"><Button variant="outline" size="sm" className="w-full"><Phone className="w-4 h-4 mr-1" /> Ligar</Button></a>
                        <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.destination + ', Moçambique')}`} target="_blank" rel="noreferrer" className="flex-1">
                          <Button variant="outline" size="sm" className="w-full"><Navigation className="w-4 h-4 mr-1" /> Mapa</Button>
                        </a>
                      </div>
                      <Input placeholder="Onde está agora? (opcional)" value={loc[s.id] || ''} maxLength={200} onChange={(e) => setLoc({ ...loc, [s.id]: e.target.value })} />
                      <Button disabled={updating !== null} className="w-full min-h-11 h-auto whitespace-normal" onClick={() => advance(s, n)}><PackageCheck className="w-4 h-4 mr-2" />{updating === s.id ? 'A atualizar…' : `Marcar: ${label[n]}`}</Button>
                      {s.status !== 'out_for_delivery' ? null : (
                        <Button disabled={updating !== null} variant="ghost" size="sm" className="w-full h-auto whitespace-normal" onClick={() => advance(s, 'returned')}>Não foi possível entregar (devolver)</Button>
                      )}
                    </>
                  )}
                </CardContent></Card>
              );
            })}
          </>
        )}
      </main>
      <BottomNav />
    </div>
  );
};

export default DriverDashboard;
