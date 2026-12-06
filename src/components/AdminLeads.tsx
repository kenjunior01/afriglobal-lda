import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Tables } from '@/integrations/supabase/types';
import { MessageCircle } from 'lucide-react';

type Lead = Tables<'business_leads'>;
const statuses = ['novo', 'contactado', 'proposta enviada', 'ganho', 'perdido'];

const AdminLeads = () => {
  const [leads, setLeads] = useState<Lead[]>([]);

  const load = async () => {
    const { data } = await supabase.from('business_leads').select('*').order('created_at', { ascending: false });
    setLeads(data || []);
  };
  useEffect(() => { load(); }, []);

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('business_leads').update({ status }).eq('id', id);
    load();
  };

  return (
    <Card>
      <CardHeader><CardTitle className="text-lg">Pedidos de empresas ({leads.length})</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        {leads.length === 0 && <p className="text-sm text-muted-foreground">Ainda sem pedidos.</p>}
        {leads.map((l) => (
          <div key={l.id} className="border border-border rounded-xl p-4 text-sm space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-foreground">{l.company_name} {l.dangerous_goods && <span className="text-destructive text-xs ml-1">· carga perigosa</span>}</p>
              <span className="text-xs text-muted-foreground">{new Date(l.created_at).toLocaleString('pt-MZ')}</span>
            </div>
            <p className="text-muted-foreground">{l.contact_name} · {l.phone} · {l.email}</p>
            <p className="text-muted-foreground">{[l.sector, l.monthly_volume, l.routes, l.nuit && `NUIT ${l.nuit}`].filter(Boolean).join(' · ')}</p>
            {l.message && <p className="text-foreground">{l.message}</p>}
            <div className="flex gap-2 pt-2">
              <Select value={l.status} onValueChange={(v) => updateStatus(l.id, v)}>
                <SelectTrigger className="w-44 h-8"><SelectValue /></SelectTrigger>
                <SelectContent>{statuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
              <Button size="sm" variant="outline" onClick={() => window.open(`https://wa.me/${l.phone.replace(/\D/g, '')}`, '_blank')}>
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default AdminLeads;
