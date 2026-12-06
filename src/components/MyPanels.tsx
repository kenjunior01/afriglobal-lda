import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { ShieldCheck, Truck, Plane, Building2 } from 'lucide-react';

/** Shows a shortcut to every panel this account can use (admin, driver, shopper, business). */
const MyPanels = () => {
  const { user, isAdmin } = useAuth();
  const [isDriver, setIsDriver] = useState(false);
  const [isShopper, setIsShopper] = useState(false);
  useEffect(() => {
    if (!user) return;
    supabase.from('drivers').select('id').eq('user_id', user.id).maybeSingle().then(({ data }) => setIsDriver(!!data));
    supabase.from('shoppers').select('id').eq('user_id', user.id).maybeSingle().then(({ data }) => setIsShopper(!!data));
  }, [user]);

  const items = [
    isAdmin && { to: '/admin', icon: ShieldCheck, title: 'Administração', sub: 'Envios, equipa, shoppers, empresas' },
    isDriver && { to: '/motorista', icon: Truck, title: 'Motorista', sub: 'As minhas entregas' },
    { to: '/compras/painel', icon: Plane, title: isShopper ? 'Personal shopper' : 'Ser personal shopper', sub: isShopper ? 'Viagens e pedidos' : 'Registe-se e venda' },
    { to: '/desk', icon: Building2, title: 'AfriGlobal Desk', sub: 'Pedir recolha' },
  { to: '/empresas', icon: Building2, title: 'Empresas', sub: 'Proposta e contrato' },
  ].filter(Boolean) as { to: string; icon: typeof Truck; title: string; sub: string }[];

  return (
    <section className="space-y-2">
      <h2 className="font-semibold text-foreground">Os meus painéis</h2>
      <div className="grid grid-cols-2 gap-3">
        {items.map(({ to, icon: Icon, title, sub }) => (
          <Link key={to} to={to} className="rounded-2xl border border-border bg-card p-4 hover:border-primary transition-colors">
            <Icon className="w-5 h-5 text-primary mb-2" />
            <p className="font-semibold text-sm text-foreground">{title}</p>
            <p className="text-xs text-muted-foreground">{sub}</p>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default MyPanels;
