import PanelBackground from '@/components/PanelBackground';
import DashboardOverview from '@/components/DashboardOverview';
import DashboardTracking from '@/components/DashboardTracking';
import DashboardLoadState from '@/components/DashboardLoadState';
import { shipmentGroups } from '@/lib/dashboard-activity';
import BrandLogo from '@/components/BrandLogo';
import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { LogOut, Plus, Package, Truck, CheckCircle2, Clock, RefreshCw } from 'lucide-react';
import type { Tables } from '@/integrations/supabase/types';
import AdminLeads from '@/components/AdminLeads';
import AdminBlog from '@/components/AdminBlog';
import AdminDrivers, { useDrivers } from '@/components/AdminDrivers';
import AdminReports from '@/components/AdminReports';
import AdminShoppers from '@/components/AdminShoppers';
import AdminSellers from '@/components/AdminSellers';
import AdminPickups from '@/components/AdminPickups';
import PlatformServices from '@/components/PlatformServices';
import AdminConversationReports from '@/components/AdminConversationReports';

type Shipment = Tables<'shipments'>;
type ShipmentStatus = Shipment['status'];

const statusLabels: Record<string, string> = {
  pending: 'Pendente',
  collected: 'Recolhido',
  in_transit: 'Em Trânsito',
  arrived_hub: 'No Hub',
  out_for_delivery: 'Em Entrega',
  delivered: 'Entregue',
  returned: 'Devolvido',
};

const statusColors: Record<string, string> = {
  pending: 'bg-muted text-muted-foreground',
  collected: 'bg-accent/20 text-accent-foreground',
  in_transit: 'bg-primary/20 text-primary',
  arrived_hub: 'bg-secondary/20 text-secondary',
  out_for_delivery: 'bg-primary/30 text-primary',
  delivered: 'bg-secondary text-secondary-foreground',
  returned: 'bg-destructive/20 text-destructive',
};

const AdminDashboard = () => {
  const { user, isAdmin, loading: authLoading, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const loadRequest = useRef(0);
  const currentAccess = useRef({ id: user?.id, isAdmin }); currentAccess.current = { id: user?.id, isAdmin };
  const [createOpen, setCreateOpen] = useState(false);
  const [statusDialogShipment, setStatusDialogShipment] = useState<Shipment | null>(null);
  const [newStatus, setNewStatus] = useState<ShipmentStatus>('pending');
  const [statusDescription, setStatusDescription] = useState('');
  const [statusLocation, setStatusLocation] = useState('');
  const [query, setQuery] = useState('');
  const { drivers, reload: reloadDrivers } = useDrivers();

  // New shipment form
  const [form, setForm] = useState({
    tracking_code: '',
    sender_name: '',
    sender_phone: '',
    receiver_name: '',
    receiver_phone: '',
    origin: 'Maputo',
    destination: '',
    cargo_type: 'Carga Geral',
    weight: '',
    estimated_delivery: '',
  });

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [authLoading, user, navigate]);

  useEffect(() => {
    loadRequest.current++;
    setShipments([]);
    setLoadError('');
    if (user && isAdmin) fetchShipments();
  }, [user, isAdmin]);

  const fetchShipments = async () => {
    if (!user || !isAdmin) return;
    const owner = user.id;
    const request = ++loadRequest.current;
    setLoading(true);
    try {
      const { data, error } = await supabase.from('shipments').select('*').order('created_at', { ascending: false });
      if (request !== loadRequest.current || currentAccess.current.id !== owner || !currentAccess.current.isAdmin) return;
      if (error) throw error;
      setShipments(data || []);
      setLoadError('');
    } catch {
      if (request === loadRequest.current && currentAccess.current.id === owner && currentAccess.current.isAdmin) setLoadError('Não foi possível carregar os envios. Tente novamente.');
    } finally {
      if (request === loadRequest.current && currentAccess.current.id === owner) setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from('shipments').insert({
      tracking_code: form.tracking_code,
      sender_name: form.sender_name,
      sender_phone: form.sender_phone,
      receiver_name: form.receiver_name,
      receiver_phone: form.receiver_phone,
      origin: form.origin,
      destination: form.destination,
      cargo_type: form.cargo_type,
      weight: form.weight ? parseFloat(form.weight) : null,
      estimated_delivery: form.estimated_delivery || null,
    });
    if (error) {
      toast({ title: 'Erro', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Envio criado com sucesso!' });
      setCreateOpen(false);
      setForm({ tracking_code: '', sender_name: '', sender_phone: '', receiver_name: '', receiver_phone: '', origin: 'Maputo', destination: '', cargo_type: 'Carga Geral', weight: '', estimated_delivery: '' });
      fetchShipments();
    }
  };

  const handleUpdateStatus = async () => {
    if (!statusDialogShipment) return;
    const { error: shipErr } = await supabase
      .from('shipments')
      .update({ status: newStatus })
      .eq('id', statusDialogShipment.id);

    if (shipErr) {
      toast({ title: 'Erro', description: shipErr.message, variant: 'destructive' });
      return;
    }

    await supabase.from('shipment_events').insert({
      shipment_id: statusDialogShipment.id,
      status: newStatus,
      description: statusDescription || `Estado atualizado para ${statusLabels[newStatus]}`,
      location: statusLocation || null,
    });

    const { error: waErr } = await supabase.functions.invoke('whatsapp-notify', { body: { shipment_id: statusDialogShipment.id } });
    toast(waErr
      ? { title: 'Estado atualizado', description: 'O aviso por WhatsApp não foi enviado (o cliente pode precisar de escrever primeiro).' }
      : { title: 'Estado atualizado!', description: 'Cliente avisado por WhatsApp.' });
    setStatusDialogShipment(null);
    setStatusDescription('');
    setStatusLocation('');
    fetchShipments();
  };

  if (authLoading) return <div className="min-h-screen flex items-center justify-center bg-background"><p className="text-muted-foreground">A carregar...</p></div>;
  if (!isAdmin) return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="max-w-sm w-full">
        <CardContent className="p-6 text-center">
          <Package className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-foreground font-medium">Acesso restrito</p>
          <p className="text-muted-foreground text-sm mt-1">Não tem permissões de administrador.</p>
          <Button variant="outline" onClick={() => navigate('/')} className="mt-4">Voltar ao início</Button>
        </CardContent>
      </Card>
    </div>
  );

  const q = query.trim().toLowerCase();
  if (loadError) return <DashboardLoadState error={loadError} onRetry={fetchShipments} />;
  const visible = q ? shipments.filter(s => [s.tracking_code, s.origin, s.destination, s.receiver_name, s.sender_name].some(v => v?.toLowerCase().includes(q))) : shipments;
  const loads: Record<string, number> = {};
  shipments.forEach(s => { if (s.driver_id && !['delivered','returned'].includes(s.status)) loads[s.driver_id] = (loads[s.driver_id] || 0) + 1; });
  const assignDriver = async (id: string, driver_id: string | null) => {
    await supabase.from('shipments').update({ driver_id }).eq('id', id);
    setShipments(prev => prev.map(s => s.id === id ? { ...s, driver_id } : s));
  };

  const stats = {
    total: shipments.length,
    inTransit: shipments.filter(s => s.status === 'in_transit').length,
    delivered: shipments.filter(s => s.status === 'delivered').length,
    pending: shipments.filter(s => s.status === 'pending').length,
  };

  return (
    <div className="relative isolate min-h-screen"><PanelBackground variant="admin" />
      <header className="border-b border-border/60 bg-card">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
            <Button variant="ghost" className="h-auto p-0 hover:bg-transparent" onClick={() => navigate('/')} aria-label="AfriGlobal — início"><BrandLogo /></Button>
            <h1 className="font-display text-sm font-bold text-muted-foreground">Painel Admin</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => navigate('/')}>Site</Button>
            <Button variant="ghost" size="sm" onClick={signOut}><LogOut className="w-4 h-4" /></Button>
          </div>
        </div>
      </header>

      <div className="dashboard-page container mx-auto max-w-7xl px-4 py-8 space-y-6">
        <DashboardOverview title="Centro de operações" subtitle="Volume de envios e distribuição atual da operação." records={shipments} groups={shipmentGroups} loading={loading} />
        <DashboardTracking loading={loading} items={shipments.map(s => ({ id: s.id, code: s.tracking_code, status: s.status, origin: s.origin, destination: s.destination, updatedAt: s.updated_at, details: [{ label: 'Carga', value: s.cargo_type }, ...(s.weight != null ? [{ label: 'Peso', value: `${s.weight} kg` }] : [])] }))} />
        <PlatformServices />
        {/* Actions */}
        <div className="flex flex-wrap gap-2">
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="w-4 h-4 mr-2" /> Novo Envio</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>Criar Novo Envio</DialogTitle></DialogHeader>
              <form onSubmit={handleCreate} className="space-y-3">
                <Input placeholder="Código de rastreio (ex: AG-2026-004)" value={form.tracking_code} onChange={e => setForm(f => ({ ...f, tracking_code: e.target.value }))} required />
                <div className="grid grid-cols-2 gap-3">
                  <Input placeholder="Nome remetente" value={form.sender_name} onChange={e => setForm(f => ({ ...f, sender_name: e.target.value }))} required />
                  <Input placeholder="Tel. remetente" value={form.sender_phone} onChange={e => setForm(f => ({ ...f, sender_phone: e.target.value }))} required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Input placeholder="Nome destinatário" value={form.receiver_name} onChange={e => setForm(f => ({ ...f, receiver_name: e.target.value }))} required />
                  <Input placeholder="Tel. destinatário" value={form.receiver_phone} onChange={e => setForm(f => ({ ...f, receiver_phone: e.target.value }))} required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Input placeholder="Origem" value={form.origin} onChange={e => setForm(f => ({ ...f, origin: e.target.value }))} required />
                  <Input placeholder="Destino" value={form.destination} onChange={e => setForm(f => ({ ...f, destination: e.target.value }))} required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Input placeholder="Tipo de carga" value={form.cargo_type} onChange={e => setForm(f => ({ ...f, cargo_type: e.target.value }))} required />
                  <Input type="number" placeholder="Peso (kg)" value={form.weight} onChange={e => setForm(f => ({ ...f, weight: e.target.value }))} />
                </div>
                <Input type="date" placeholder="Entrega estimada" value={form.estimated_delivery} onChange={e => setForm(f => ({ ...f, estimated_delivery: e.target.value }))} />
                <Button type="submit" className="w-full">Criar Envio</Button>
              </form>
            </DialogContent>
          </Dialog>
          <Button variant="outline" onClick={fetchShipments}><RefreshCw className="w-4 h-4" /></Button>
          <Input placeholder="Procurar código, cidade ou nome" value={query} onChange={e => setQuery(e.target.value)} className="max-w-xs" />
        </div>

        {/* Shipments table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Código</TableHead>
                  <TableHead className="hidden md:table-cell">Rota</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="hidden md:table-cell">Destinatário</TableHead>
                  <TableHead className="hidden lg:table-cell">Motorista</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">A carregar...</TableCell></TableRow>
                ) : visible.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">Nenhum envio encontrado</TableCell></TableRow>
                ) : visible.map(s => (
                  <TableRow key={s.id}>
                    <TableCell className="font-mono text-sm font-medium">{s.tracking_code}</TableCell>
                    <TableCell className="hidden md:table-cell text-sm">{s.origin} → {s.destination}</TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${statusColors[s.status] || ''}`}>
                        {statusLabels[s.status] || s.status}
                      </span>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-sm">{s.receiver_name}</TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <Select value={s.driver_id || 'none'} onValueChange={v => assignDriver(s.id, v === 'none' ? null : v)}>
                        <SelectTrigger className="h-8 w-40"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Sem motorista</SelectItem>
                          {drivers.filter(d => d.active || d.id === s.driver_id).map(d => <SelectItem key={d.id} value={d.id}>{d.full_name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Button size="sm" variant="outline" onClick={() => { setStatusDialogShipment(s); setNewStatus(s.status); }}>
                        Atualizar
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Update status dialog */}
        <Dialog open={!!statusDialogShipment} onOpenChange={open => !open && setStatusDialogShipment(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Atualizar Estado — {statusDialogShipment?.tracking_code}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <Select value={newStatus} onValueChange={v => setNewStatus(v as ShipmentStatus)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(statusLabels).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input placeholder="Descrição do evento" value={statusDescription} onChange={e => setStatusDescription(e.target.value)} />
              <Input placeholder="Localização (opcional)" value={statusLocation} onChange={e => setStatusLocation(e.target.value)} />
              <Button onClick={handleUpdateStatus} className="w-full">Guardar</Button>
            </div>
          </DialogContent>
        </Dialog>

        <AdminReports shipments={shipments} />
        <AdminDrivers drivers={drivers} reload={reloadDrivers} loads={loads} />
        <AdminPickups />
        <AdminConversationReports />
        <AdminShoppers />
        <AdminSellers />
        <AdminLeads />
        <AdminBlog />
      </div>
    </div>
  );
};

export default AdminDashboard;
