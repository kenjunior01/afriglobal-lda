import { useEnglishCopy } from '@/lib/english-copy';
import { useState } from 'react';
import { Building2, FileText, CalendarClock, Headphones, ShieldCheck, TrendingDown, CheckCircle2, MessageCircle, Ship, ScrollText } from 'lucide-react';
import { z } from 'zod';
import PageShell from '@/components/PageShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { company, whatsappLink } from '@/config/company';
import { useAuth } from '@/contexts/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { requestAccountPath } from '@/lib/chat-actions';

const benefits = [
  { icon: FileText, title: 'Fatura mensal', text: 'Conta empresarial com faturação consolidada e NUIT.' },
  { icon: TrendingDown, title: 'Preço por volume', text: 'Tarifas negociadas para envios regulares.' },
  { icon: CalendarClock, title: 'Recolha programada', text: 'Recolhemos no seu armazém em dias fixos.' },
  { icon: Headphones, title: 'Gestor dedicado', text: 'Um contacto directo por WhatsApp para a sua conta.' },
  { icon: ShieldCheck, title: 'Carga perigosa', text: 'Equipa e documentação para mercadorias perigosas.' },
  { icon: Ship, title: 'Desalfandegamento', text: 'Tratamos do desembaraço aduaneiro das suas importações e exportações.' },
  { icon: ScrollText, title: 'Registo de empresas', text: 'Apoio no registo e legalização da sua empresa em Moçambique.' },
  { icon: Building2, title: 'Todo o país', text: 'Beira, Chimoio, Tete, Quelimane, Nampula, Nacala, Lichinga, Pemba.' },
];

const sectors = ['Mineração', 'Petróleo e gás', 'Agro e agroquímicos', 'Comércio / retalho', 'E-commerce', 'Indústria', 'Saúde / farmácia', 'Construção', 'ONG / governo', 'Outro'];
const volumes = ['Até 100 kg/mês', '100–500 kg/mês', '500 kg–2 t/mês', 'Mais de 2 t/mês'];

const schema = z.object({
  company_name: z.string().trim().min(1, 'Nome da empresa obrigatório').max(200),
  contact_name: z.string().trim().min(1, 'Nome obrigatório').max(200),
  email: z.string().trim().email('Email inválido').max(255),
  phone: z.string().trim().min(6, 'Telefone inválido').max(30),
  nuit: z.string().trim().max(30).optional(),
  message: z.string().trim().max(2000).optional(),
});

const BusinessPage = () => {
  const tr = useEnglishCopy();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [conversation, setConversation] = useState('');
  const { toast } = useToast();
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ company_name: '', contact_name: '', email: '', phone: '', nuit: '', sector: '', monthly_volume: '', routes: '', dangerous_goods: false, customs_clearance: false, company_registration: false, message: '' });
  const set = (k: string, v: string | boolean) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const accountPath = requestAccountPath(user?.id, '/empresas');
    if (accountPath) { navigate(accountPath); return; }
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast({ title: tr("Verifique os dados"), description: tr(parsed.error.issues[0].message), variant: 'destructive' });
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.rpc('submit_business_proposal', { _data: { ...form, ...parsed.data } });
    setLoading(false);
    if (error || !data) {
      toast({ title: tr("Não foi possível enviar"), description: tr("Tente novamente ou fale connosco por WhatsApp."), variant: 'destructive' });
      return;
    }
    setConversation(data);
    setSent(true);
  };

  const waText = `*PEDIDO DE PROPOSTA EMPRESARIAL*\nEmpresa: ${form.company_name}\nContacto: ${form.contact_name}\nTelefone: ${form.phone}\nEmail: ${form.email}\nNUIT: ${form.nuit || '-'}\nSector: ${form.sector || '-'}\nVolume: ${form.monthly_volume || '-'}\nRotas: ${form.routes || '-'}\nCarga perigosa: ${form.dangerous_goods ? 'Sim' : 'Não'}\nDesalfandegamento: ${form.customs_clearance ? 'Sim' : 'Não'}\nRegisto de empresa: ${form.company_registration ? 'Sim' : 'Não'}\n${form.message ? `Mensagem: ${form.message}` : ''}`;

  return (
    <PageShell title={tr("Para Empresas")}>
      <section className="container mx-auto px-4 py-8">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4">
          <Building2 className="w-3.5 h-3.5" /> {tr("Soluções empresariais")}
        </span>
        <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3 max-w-2xl">
          {tr("A logística da sua empresa,")} <span className="text-primary">{tr("resolvida")}</span>
        </h2>
        <p className="text-muted-foreground max-w-xl mb-8">
          {tr("Contratos para envios regulares, carga perigosa e distribuição nacional. Peça uma proposta e respondemos com tarifas para o seu volume.")}
        </p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-10">
          {benefits.map((b) => (
            <div key={tr(b.title)} className="bg-card rounded-2xl p-5 border border-border/60 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center mb-3">
                <b.icon className="w-5 h-5 text-secondary" />
              </div>
              <h3 className="font-semibold text-foreground text-sm mb-1">{tr(b.title)}</h3>
              <p className="text-xs text-muted-foreground">{tr(b.text)}</p>
            </div>
          ))}
        </div>

        <div id="proposta" className="max-w-2xl bg-card rounded-2xl border border-border/60 shadow-sm p-6">
          {sent ? (
            <div className="text-center py-6">
              <CheckCircle2 className="w-12 h-12 text-secondary mx-auto mb-3" />
              <h3 className="font-display text-xl font-bold text-foreground mb-2">{tr("Pedido recebido")}</h3>
              <p className="text-sm text-muted-foreground mb-5">{tr("Proposta guardada na sua conta. Continue a conversa com a equipa na plataforma.")}</p>
              <Button asChild className="mb-3"><Link to={`/mensagens/${conversation}`}><MessageCircle />{tr('Abrir proposta nas mensagens')}</Link></Button>
              <Button variant="whatsapp" onClick={() => window.open(whatsappLink(waText), '_blank')}>
                <MessageCircle className="w-4 h-4" /> {tr("Enviar por WhatsApp")}
              </Button>
            </div>
          ) : !user ? (
            <div className="space-y-4"><h3 className="font-display text-xl font-bold">{tr('Pedir proposta comercial')}</h3><p className="text-muted-foreground text-sm">{tr('Entre ou crie conta antes de pedir uma proposta.')}</p><Button asChild><Link to={requestAccountPath(undefined, '/empresas') || '/auth'}>{tr('Entrar ou criar conta para solicitar')}</Link></Button></div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <h3 className="font-display text-xl font-bold text-foreground">{tr("Pedir proposta comercial")}</h3>
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1"><Label>{tr("Empresa *")}</Label><Input value={form.company_name} onChange={(e) => set('company_name', e.target.value)} maxLength={200} /></div>
                <div className="space-y-1"><Label>NUIT</Label><Input value={form.nuit} onChange={(e) => set('nuit', e.target.value)} maxLength={30} /></div>
                <div className="space-y-1"><Label>{tr("Nome do contacto *")}</Label><Input value={form.contact_name} onChange={(e) => set('contact_name', e.target.value)} maxLength={200} /></div>
                <div className="space-y-1"><Label>{tr("Telefone / WhatsApp *")}</Label><Input value={form.phone} onChange={(e) => set('phone', e.target.value)} maxLength={30} placeholder="+258 ..." /></div>
                <div className="space-y-1 sm:col-span-2"><Label>Email *</Label><Input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} maxLength={255} /></div>
                <div className="space-y-1">
                  <Label>{tr("Sector")}</Label>
                  <Select value={form.sector} onValueChange={(v) => set('sector', v)}>
                    <SelectTrigger><SelectValue placeholder={tr("Escolha")} /></SelectTrigger>
                    <SelectContent>{sectors.map((s) => <SelectItem key={s} value={s}>{tr(s)}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>{tr("Volume mensal")}</Label>
                  <Select value={form.monthly_volume} onValueChange={(v) => set('monthly_volume', v)}>
                    <SelectTrigger><SelectValue placeholder={tr("Escolha")} /></SelectTrigger>
                    <SelectContent>{volumes.map((s) => <SelectItem key={s} value={s}>{tr(s)}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1 sm:col-span-2"><Label>{tr("Rotas principais")}</Label><Input value={form.routes} onChange={(e) => set('routes', e.target.value)} placeholder={tr("Ex: Maputo → Tete, Maputo → Pemba")} maxLength={300} /></div>
              </div>
              <div className="space-y-2">
                <Label>{tr("Serviços de interesse")}</Label>
                <label className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 text-sm cursor-pointer">
                  <Checkbox checked={form.dangerous_goods} onCheckedChange={(c) => set('dangerous_goods', !!c)} />
                  {tr("Carga perigosa")}
                </label>
                <label className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 text-sm cursor-pointer">
                  <Checkbox checked={form.customs_clearance} onCheckedChange={(c) => set('customs_clearance', !!c)} />
                  {tr("Desalfandegamento (importação / exportação)")}
                </label>
                <label className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 text-sm cursor-pointer">
                  <Checkbox checked={form.company_registration} onCheckedChange={(c) => set('company_registration', !!c)} />
                  {tr("Registo e legalização de empresa")}
                </label>
              </div>
              <div className="space-y-1"><Label>{tr("Mensagem")}</Label><Textarea value={form.message} onChange={(e) => set('message', e.target.value)} maxLength={2000} rows={3} /></div>
              <Button type="submit" variant="hero" className="w-full" disabled={loading}>{loading ? tr("A enviar...") : tr("Pedir proposta")}</Button>
              <p className="text-[11px] text-muted-foreground text-center">{tr("Ou ligue")} {company.phoneDisplay}</p>
            </form>
          )}
        </div>
      </section>
    </PageShell>
  );
};

export default BusinessPage;
