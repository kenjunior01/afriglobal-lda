import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { Plus, Truck, Trash2 } from 'lucide-react';
import type { Tables } from '@/integrations/supabase/types';
import LinkDriverDialog from '@/components/LinkDriverDialog';

export type Driver = Tables<'drivers'>;

export function useDrivers() {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const load = async () => {
    const { data } = await supabase.from('drivers').select('*').order('full_name');
    setDrivers(data || []);
  };
  useEffect(() => { load(); }, []);
  return { drivers, reload: load };
}

const AdminDrivers = ({ drivers, reload, loads }: { drivers: Driver[]; reload: () => void; loads: Record<string, number> }) => {
  const [form, setForm] = useState({ full_name: '', phone: '', vehicle: '', plate: '' });
  const [linking, setLinking] = useState<Driver | null>(null);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from('drivers').insert(form);
    if (error) return toast.error(error.message);
    setForm({ full_name: '', phone: '', vehicle: '', plate: '' });
    toast.success('Motorista adicionado');
    reload();
  };

  return (
    <Card>
      <CardHeader><CardTitle className="text-base flex items-center gap-2"><Truck className="w-4 h-4" /> Motoristas e viaturas</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={add} className="grid gap-2 sm:grid-cols-5">
          <Input required placeholder="Nome" value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))} />
          <Input required placeholder="Telefone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
          <Input placeholder="Viatura" value={form.vehicle} onChange={e => setForm(f => ({ ...f, vehicle: e.target.value }))} />
          <Input placeholder="Matrícula" value={form.plate} onChange={e => setForm(f => ({ ...f, plate: e.target.value }))} />
          <Button type="submit"><Plus className="w-4 h-4 mr-1" /> Adicionar</Button>
        </form>
        {drivers.length === 0 ? <p className="text-sm text-muted-foreground">Ainda sem motoristas.</p> : (
          <div className="divide-y divide-border">
            {drivers.map(d => (
              <div key={d.id} className="py-2 flex items-center gap-3 text-sm">
                <div className="flex-1">
                  <p className="font-medium text-foreground">{d.full_name}</p>
                  <p className="text-xs text-muted-foreground">{d.phone} · {d.vehicle || '—'} {d.plate || ''} · {loads[d.id] || 0} envios ativos · {d.user_id ? 'Conta ligada' : 'Sem conta'}</p>
                </div>
                {!d.user_id ? (
                  <Button size="sm" variant="outline" onClick={() => setLinking(d)}>Ligar conta</Button>
                ) : (
                  <Button size="sm" variant="ghost" onClick={async () => {
                    if (!window.confirm(`Desligar a conta de ${d.full_name}? Deixará de ver as entregas.`)) return;
                    const { data } = await supabase.rpc('admin_unlink_driver', { _driver_id: d.id });
                    if (data === 'ok') { toast.success('Conta desligada'); reload(); } else toast.error('Sem permissão');
                  }}>Desligar</Button>
                )}
                <Switch checked={d.active} onCheckedChange={async v => { await supabase.from('drivers').update({ active: v }).eq('id', d.id); reload(); }} aria-label="Ativo" />
                <Button variant="ghost" size="icon" onClick={async () => { await supabase.from('drivers').delete().eq('id', d.id); reload(); }} aria-label="Remover">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
        <LinkDriverDialog driver={linking} onClose={() => setLinking(null)} onDone={reload} />
      </CardContent>
    </Card>
  );
};

export default AdminDrivers;
