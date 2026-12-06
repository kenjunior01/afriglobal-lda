import PanelBackground from '@/components/PanelBackground';
import DashboardOverview from '@/components/DashboardOverview';
import DashboardTracking from '@/components/DashboardTracking';
import { shipmentGroups } from '@/lib/dashboard-activity';
import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useLang, statusText } from '@/contexts/LanguageContext';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Package, Plus, LogOut, BellRing, ArrowRight, Calculator } from 'lucide-react';
import MyShopperOrders from '@/components/MyShopperOrders';
import MyPanels from '@/components/MyPanels';
import PlatformServices from '@/components/PlatformServices';
import OrderConversationButton from '@/components/OrderConversationButton';
import type { Tables } from '@/integrations/supabase/types';

type Shipment = Tables<'shipments'>;

const AccountPage = () => {
  const { user, loading, signOut, isAdmin } = useAuth();
  const { t, lang } = useLang();
  const navigate = useNavigate();
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [shipmentsLoading, setShipmentsLoading] = useState(true);
  const currentUser = useRef(user?.id); currentUser.current = user?.id;
  const [code, setCode] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [perm, setPerm] = useState(typeof Notification !== 'undefined' ? Notification.permission : 'denied');

  const load = async () => {
    if (!user) return;
    const owner = user.id;
    const { data } = await supabase.from('shipments').select('*').eq('customer_user_id', user.id).order('created_at', { ascending: false });
    if (currentUser.current !== owner) return;
    setShipments(data || []);
    setShipmentsLoading(false);
  };

  useEffect(() => { if (!loading && !user) navigate('/auth'); }, [user, loading, navigate]);
  useEffect(() => { setShipments([]); setShipmentsLoading(true); load(); }, [user?.id]);

  const claim = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { data } = await supabase.rpc('claim_shipment', { _code: code, _phone: phone });
    setBusy(false);
    if (data) { toast.success(t('linked')); setCode(''); setPhone(''); load(); }
    else toast.error(t('notFound'));
  };

  const enableAlerts = async () => {
    if (typeof Notification === 'undefined') return;
    setPerm(await Notification.requestPermission());
  };

  if (!user) return null;
  const active = shipments.filter((s) => !['delivered', 'returned'].includes(s.status)).length;
  const delivered = shipments.filter((s) => s.status === 'delivered').length;

  return (
    <div className="relative isolate min-h-screen pb-24"><PanelBackground variant="account" />
      <Header />
      <main className="dashboard-page container mx-auto px-4 py-8 max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-bold text-foreground">{t('myAccount')}</h1>
            <p className="text-sm text-muted-foreground break-all">{user.email}</p>
          </div>
          <div className="flex gap-2">
            {isAdmin && <Button variant="outline" size="sm" onClick={() => navigate('/admin')}>Admin</Button>}
            <Button variant="ghost" size="sm" onClick={async () => { await signOut(); navigate('/'); }}>
              <LogOut className="w-4 h-4 mr-1" /> {t('signOut')}
            </Button>
          </div>
        </div>

        <DashboardOverview title={lang === 'en' ? 'Your shipments, at a glance' : 'Os seus envios, num relance'} subtitle={lang === 'en' ? 'Requests, deliveries and current shipment status.' : 'Pedidos, entregas e estado atual dos seus envios.'} records={shipments} groups={shipmentGroups} loading={shipmentsLoading} />
        <DashboardTracking loading={shipmentsLoading} items={shipments.map(s => ({ id: s.id, code: s.tracking_code, status: s.status, origin: s.origin, destination: s.destination, updatedAt: s.updated_at, details: [{ label: lang === 'en' ? 'Cargo' : 'Carga', value: s.cargo_type }, ...(s.weight != null ? [{ label: lang === 'en' ? 'Weight' : 'Peso', value: `${s.weight} kg` }] : [])] }))} />

        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" className="h-12" onClick={() => navigate('/cotar')}>
            <Calculator className="w-4 h-4 mr-2" /> {t('newQuote')}
          </Button>
          <Button variant={perm === 'granted' ? 'secondary' : 'default'} className="h-12" onClick={enableAlerts} disabled={perm === 'granted'}>
            <BellRing className="w-4 h-4 mr-2" /> {perm === 'granted' ? t('alertsOn') : t('enableAlerts')}
          </Button>
        </div>

        <Card><CardContent className="p-4 space-y-3">
          <p className="font-semibold text-foreground">{t('addShipment')}</p>
          <p className="text-xs text-muted-foreground">{t('addShipmentHint')}</p>
          <form onSubmit={claim} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <Input required placeholder="AG-2026-001" value={code} onChange={(e) => setCode(e.target.value)} aria-label={t('trackingCode')} />
            <Input required placeholder={t('phone')} value={phone} onChange={(e) => setPhone(e.target.value)} />
            <Button type="submit" disabled={busy}><Plus className="w-4 h-4 mr-1" />{t('add')}</Button>
          </form>
        </CardContent></Card>

        <MyPanels />
        <PlatformServices />

        <MyShopperOrders />

        <section className="space-y-3">
          <h2 className="font-semibold text-foreground">{t('myShipments')}</h2>
          {shipments.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t('noShipments')}</p>
          ) : shipments.map((s) => (
            <Card key={s.id}><CardContent className="p-4 flex flex-wrap items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Package className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-foreground">{s.tracking_code}</p>
                <p className="text-xs text-muted-foreground truncate">{s.origin} → {s.destination} · {s.cargo_type}</p>
              </div>
              <Badge variant="secondary">{statusText[lang][s.status]}</Badge>
              <OrderConversationButton kind="shipment" reference={s.id} title={s.tracking_code} />
              <Button variant="ghost" size="icon" onClick={() => navigate(`/rastrear?code=${s.tracking_code}`)} aria-label={t('details')}>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </CardContent></Card>
          ))}
        </section>
      </main>
      <BottomNav />
    </div>
  );
};

export default AccountPage;
