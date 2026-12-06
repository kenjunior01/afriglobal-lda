import { Card, CardContent, CardHeader, CardTitle } from '@afriglobal/ui/components/ui/Card';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { Input } from '@afriglobal/ui/components/ui/Input';
import { Label } from '@afriglobal/ui/components/ui/Label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@afriglobal/ui/components/ui/Select';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@afriglobal/ui/components/ui/Tabs';
import { Badge } from '@afriglobal/ui/components/ui/Badge';
import { FileUpload } from '@afriglobal/ui/components/ui/FileUpload';
import { cn, formatRelativeTime } from '@afriglobal/ui/lib/utils';
import { Shield, Save, AlertTriangle, CheckCircle, XCircle, Plus } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/hooks/useAuthStore';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';

const companySchema = z.object({
  name: z.string().min(2, 'Nome da empresa deve ter pelo menos 2 caracteres'),
  legalName: z.string().optional(),
  taxId: z.string().optional(),
  country: z.string().min(2, 'País obrigatório'),
  sector: z.string().min(2, 'Setor obrigatório'),
  size: z.enum(['micro', 'small', 'medium', 'large']),
  description: z.string().optional(),
  website: z.string().url('URL inválida').optional().or(z.literal('')),
  phone: z.string().optional(),
  email: z.string().email('Email inválido').optional().or(z.literal('')),
  address: z.string().optional(),
  city: z.string().optional(),
  certifications: z.array(z.string()).optional(),
  capacity: z.string().optional(),
  markets: z.array(z.string()).optional(),
  needs: z.array(z.string()).optional(),
  verificationLevel: z.number().min(1).max(4).optional(),
  logoUrl: z.string().url().optional().or(z.literal('')),
});

type CompanyForm = z.infer<typeof companySchema>;

const sectors = [
  { value: 'agriculture', label: 'Agricultura e Agroindústria' },
  { value: 'mining', label: 'Mineração e Recursos Naturais' },
  { value: 'manufacturing', label: 'Manufatura e Indústria' },
  { value: 'technology', label: 'Tecnologia e Serviços Digitais' },
  { value: 'logistics', label: 'Logística e Transporte' },
  { value: 'finance', label: 'Finanças e Seguros' },
  { value: 'energy', label: 'Energia e Recursos Renováveis' },
  { value: 'construction', label: 'Construção e Infraestrutura' },
  { value: 'healthcare', label: 'Saúde e Farmacêutica' },
  { value: 'education', label: 'Educação e Formação' },
  { value: 'tourism', label: 'Turismo e Hotelaria' },
  { value: 'retail', label: 'Retalho e Comércio' },
  { value: 'services', label: 'Serviços Profissionais' },
  { value: 'other', label: 'Outro' },
];

const countries = [
  { code: 'MZ', name: 'Moçambique' },
  { code: 'AO', name: 'Angola' },
  { code: 'ZA', name: 'África do Sul' },
  { code: 'KE', name: 'Quénia' },
  { code: 'GH', name: 'Gana' },
  { code: 'NG', name: 'Nigéria' },
  { code: 'RW', name: 'Ruanda' },
  { code: 'TZ', name: 'Tanzânia' },
  { code: 'UG', name: 'Uganda' },
  { code: 'ZW', name: 'Zimbabué' },
  { code: 'ZM', name: 'Zâmbia' },
  { code: 'MW', name: 'Malawi' },
  { code: 'BW', name: 'Botswana' },
  { code: 'NA', name: 'Namíbia' },
  { code: 'SZ', name: 'Eswatini' },
  { code: 'LS', name: 'Lesoto' },
  { code: 'MU', name: 'Maurícia' },
  { code: 'SC', name: 'Seicheles' },
  { code: 'KM', name: 'Comores' },
  { code: 'CV', name: 'Cabo Verde' },
  { code: 'ST', name: 'São Tomé e Príncipe' },
  { code: 'GW', name: 'Guiné-Bissau' },
  { code: 'GN', name: 'Guiné' },
  { code: 'SL', name: 'Serra Leoa' },
  { code: 'LR', name: 'Libéria' },
  { code: 'CI', name: 'Costa do Marfim' },
  { code: 'BF', name: 'Burkina Faso' },
  { code: 'ML', name: 'Mali' },
  { code: 'NE', name: 'Níger' },
  { code: 'TD', name: 'Chade' },
  { code: 'CF', name: 'Rep. Centro-Africana' },
  { code: 'CG', name: 'Congo' },
  { code: 'CD', name: 'RD Congo' },
  { code: 'GA', name: 'Gabão' },
  { code: 'GQ', name: 'Guiné Equatorial' },
  { code: 'DJ', name: 'Djibuti' },
  { code: 'ER', name: 'Eritreia' },
  { code: 'ET', name: 'Etiópia' },
  { code: 'SO', name: 'Somália' },
  { code: 'SD', name: 'Sudão' },
  { code: 'SS', name: 'Sudão do Sul' },
  { code: 'EG', name: 'Egito' },
  { code: 'LY', name: 'Líbia' },
  { code: 'TN', name: 'Tunísia' },
  { code: 'DZ', name: 'Argélia' },
  { code: 'MA', name: 'Marrocos' },
  { code: 'MR', name: 'Mauritânia' },
];

const sizes = [
  { value: 'micro', label: 'Micro (1-9 colaboradores)' },
  { value: 'small', label: 'Pequena (10-49 colaboradores)' },
  { value: 'medium', label: 'Média (50-249 colaboradores)' },
  { value: 'large', label: 'Grande (250+ colaboradores)' },
];

const certifications = ['HACCP', 'ISO 9001', 'ISO 14001', 'ISO 22000', 'GlobalGAP', 'Orgânico', 'Fair Trade', 'Rainforest Alliance', 'UTZ', 'BRC', 'IFS', 'FSSC 22000', 'Halal', 'Kosher'];

export function AdminSettings() {
  const { company, setCompany } = useAuthStore();
  const [logo, setLogo] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'general' | 'team' | 'verification' | 'billing' | 'integrations'>('general');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CompanyForm>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      name: company?.name || '',
      legalName: company?.legal_name || '',
      taxId: company?.tax_id || '',
      country: company?.country_code || 'MZ',
      sector: company?.sector || '',
      size: company?.size || 'micro',
      description: company?.description || '',
      website: company?.website || '',
      phone: company?.phone || '',
      email: company?.email || '',
      address: company?.address || '',
      city: company?.city || '',
      certifications: company?.certifications || [],
      capacity: company?.capacity || '',
      markets: company?.markets || [],
      needs: company?.needs || [],
      verificationLevel: company?.verification_level || 1,
    },
  });

  const onSubmit = async (data: CompanyForm) => {
    setSaving(true);
    try {
      if (logo) {
        const fileExt = logo.name.split('.').pop();
        const fileName = `logos/${company?.id}-${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('company-assets')
          .upload(fileName, logo);
        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('company-assets')
          .getPublicUrl(fileName);

        data = { ...data, logoUrl: publicUrl };
      }

      const { error } = await supabase
        .from('companies')
        .update({
          name: data.name,
          legal_name: data.legalName,
          tax_id: data.taxId,
          country_code: data.country,
          sector: data.sector,
          size: data.size,
          description: data.description,
          website: data.website,
          phone: data.phone,
          email: data.email,
          address: data.address,
          city: data.city,
          certifications: data.certifications,
          capacity: data.capacity,
          markets: data.markets,
          needs: data.needs,
          verification_level: data.verificationLevel,
          logoUrl: data.logoUrl,
        })
        .eq('id', company?.id);

      if (error) throw error;

      setCompany({ ...company, ...data });
      toast.success('Configurações salvas com sucesso!');
    } catch (err: any) {
      toast.error(err.message || 'Erro ao salvar');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-display-sm font-bold text-foreground">Configurações da Empresa</h1>
          <p className="text-body text-muted-foreground">Gerencie as informações e preferências da sua empresa</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="space-y-6">
        <TabsList>
          <TabsTrigger value="general">Geral</TabsTrigger>
          <TabsTrigger value="team">Equipa</TabsTrigger>
          <TabsTrigger value="verification">Verificação</TabsTrigger>
          <TabsTrigger value="billing">Subscrição</TabsTrigger>
          <TabsTrigger value="integrations">Integrações</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Informações Básicas</CardTitle>
                  {logo && (
                    <div className="relative w-16 h-16">
                      <img src={URL.createObjectURL(logo)} alt="Logo" className="w-full h-full rounded-lg object-cover" />
                      <label className="absolute bottom-0 right-0 p-1 bg-destructive text-destructive-foreground rounded-full cursor-pointer hover:bg-destructive/90">
                        <XCircle className="h-4 w-4" />
                        <input type="file" accept="image/*" className="sr-only" onChange={(e) => e.target.files?.[0] && setLogo(e.target.files[0])} />
                      </label>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <FileUpload
                  label="Logo da empresa"
                  accept="image/*"
                  maxSize={2 * 1024 * 1024}
                  onFilesChange={([file]) => setLogo(file)}
                  value={logo ? [logo] : []}
                  onRemove={() => setLogo(null)}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Identificação</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nome comercial *</Label>
                    <Input id="name" error={errors.name?.message} {...register('name')} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="legalName">Nome legal (razão social)</Label>
                    <Input id="legalName" placeholder="AgroExport Moçambique Lda" {...register('legalName')} />
                  </div>
                </div>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="taxId">NUIT / NIF / CNPJ</Label>
                    <Input id="taxId" placeholder="123456789" {...register('taxId')} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="country">País *</Label>
                    <Select
                      value={watch('country')}
                      onValueChange={(v) => setValue('country', v)}
                      >
                      <SelectTrigger><SelectValue placeholder="Selecionar país" /></SelectTrigger>
                      <SelectContent>
                        {countries.map((c) => <SelectItem key={c.code} value={c.code}>{c.name} ({c.code})</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sector">Setor principal *</Label>
                    <Select
                      value={watch('sector')}
                      onValueChange={(v) => setValue('sector', v)}
                      >
                      <SelectTrigger><SelectValue placeholder="Selecionar setor" /></SelectTrigger>
                      <SelectContent>
                        {sectors.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="size">Tamanho *</Label>
                    <Select
                      value={watch('size') as "micro" | "small" | "medium" | "large"}
                      onValueChange={(v) => setValue('size', v as "micro" | "small" | "medium" | "large")}
                      >
                      <SelectTrigger><SelectValue placeholder="Selecionar tamanho" /></SelectTrigger>
                      <SelectContent>
                        {sizes.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Descrição da empresa</Label>
                  <textarea
                    rows={3}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-body placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                    {...register('description')}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Contacto e Localização</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="description">Descrição da empresa</Label>
                  <textarea
                    rows={4}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-body placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                    {...register('description')}
                  />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="website">Website</Label>
                    <Input id="website" type="url" placeholder="https://empresa.com" {...register('website')} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Telefone</Label>
                    <Input id="phone" placeholder="+258 84 000 0000" {...register('phone')} />
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email de contacto</Label>
                    <Input id="email" type="email" placeholder="contacto@empresa.com" {...register('email')} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Endereço</Label>
                    <Input id="address" placeholder="Av. 25 de Setembro, 123" {...register('address')} />
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">Cidade</Label>
                    <Input id="city" placeholder="Maputo" {...register('city')} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Perfil Comercial</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Capacidade de produção/fornecimento</Label>
                  <textarea
                    rows={3}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-body placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                    placeholder="Ex: 500 ton/mês de milho, armazenagem 2000 ton, lead time 14 dias..."
                    {...register('capacity')}
                  />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Certificações</Label>
                    <Select
                      value={((watch('certifications') ?? []) as string[]).join(', ')}
                      onValueChange={(v) => setValue('certifications', v.split(', ').filter(Boolean))}
                    >
                      <SelectTrigger><SelectValue placeholder="Selecionar certificações..." /></SelectTrigger>
                      <SelectContent>
                        {certifications.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Mercados-alvo (países)</Label>
                    <Select
                      value={((watch('markets') ?? []) as string[]).join(', ')}
                      onValueChange={(v) => setValue('markets', v.split(', ').filter(Boolean))}
                    >
                      <SelectTrigger><SelectValue placeholder="Selecionar países..." /></SelectTrigger>
                      <SelectContent>
                        {countries.map((c) => <SelectItem key={c.code} value={c.code}>{c.name} ({c.code})</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Necessidades de negócio</Label>
                    <Select
                      value={((watch('needs') ?? []) as string[]).join(', ')}
                      onValueChange={(v) => setValue('needs', v.split(', ').filter(Boolean))}
                    >
                      <SelectTrigger><SelectValue placeholder="Selecionar necessidades..." /></SelectTrigger>
                      <SelectContent>
                        {['Compradores', 'Fornecedores', 'Parceiros logísticos', 'Distribuidores', 'Investidores', 'Financiamento', 'Tecnologia', 'Certificações'].map((n) => <SelectItem key={n} value={n}>{n}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end">
              <Button type="submit" loading={saving}>
                <Save className="h-4 w-4 mr-2" />
                Salvar alterações
              </Button>
            </div>
          </form>
        </TabsContent>

        <TabsContent value="team">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Gestão de Equipa</CardTitle>
              <Button size="sm"><Plus className="h-4 w-4 mr-2" />Convidar membro</Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { name: 'João Silva', email: 'joao@empresa.com', role: 'Admin', status: 'Ativo', avatar: null },
                  { name: 'Maria Santos', email: 'maria@empresa.com', role: 'Sales', status: 'Ativo', avatar: null },
                  { name: 'Pedro Costa', email: 'pedro@empresa.com', role: 'Procurement', status: 'Pendente', avatar: null },
                ].map((member, i) => (
                  <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">
                        {member.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <p className="font-medium">{member.name}</p>
                        <p className="text-body-sm text-muted-foreground">{member.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={member.role === 'Admin' ? 'default' : member.role === 'Sales' ? 'success' : 'info'}>{member.role}</Badge>
                      <Badge variant={member.status === 'Ativo' ? 'success' : 'warning'}>{member.status}</Badge>
                      <Button variant="ghost" size="icon"><AlertTriangle className="h-4 w-4" /></Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="verification">
          <Card>
            <CardHeader>
              <CardTitle>Verificação da Empresa</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-4 p-4 border rounded-lg">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Shield className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h4 className="font-medium">Nível de Verificação Atual</h4>
                  <Badge variant={`verification${company?.verification_level || 1}` as any}>
                    Nível {company?.verification_level || 1}
                  </Badge>
                </div>
              </div>

              <div className="space-y-4">
                {[
                  { level: 1, title: 'Verificação Básica', desc: 'Email e telefone confirmados', reqs: ['Email verificado', 'Telefone verificado'], status: 'complete' },
                  { level: 2, title: 'Verificação Documental', desc: 'Documentos legais da empresa validados', reqs: ['NUIT/NIF válido', 'Licença de atividade', 'Certidão de registo'], status: company?.verification_level >= 2 ? 'complete' : 'pending' },
                  { level: 3, title: 'Verificação de Identidade', desc: 'Biometria e selfie do representante legal', reqs: ['Selfie com liveness', 'Documento de identificação (BI/Passaporte)', 'Comprovativo de morada'], status: company?.verification_level >= 3 ? 'complete' : 'pending' },
                  { level: 4, title: 'Auditoria Presencial', desc: 'Validação física por parceiro certificado', reqs: ['Visita às instalações', 'Verificação de capacidade', 'Entrevista com gestão'], status: company?.verification_level >= 4 ? 'complete' : 'pending' },
                ].map((step) => (
                  <div key={step.level} className="flex items-center gap-4 p-4 border rounded-lg">
                    <div className={cn('w-10 h-10 rounded-full flex items-center justify-center font-medium', step.status === 'complete' ? 'bg-success text-success-foreground' : step.status === 'pending' ? 'bg-warning/10 text-warning' : 'bg-muted text-muted-foreground')}>
                      {step.status === 'complete' ? <CheckCircle className="h-5 w-5" /> : step.level}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">Nível {step.level}: {step.title}</span>
                        <Badge variant={step.status === 'complete' ? 'success' : step.status === 'pending' ? 'warning' : 'muted'}>
                          {step.status === 'complete' ? 'Concluído' : step.status === 'pending' ? 'Pendente' : 'Bloqueado'}
                        </Badge>
                      </div>
                      <p className="text-body-sm text-muted-foreground">{step.desc}</p>
                      <ul className="text-body-sm text-muted-foreground mt-1 space-y-1">
                        {step.reqs.map((r, i) => (
                          <li key={i} className="flex items-center gap-1">
                            {step.status === 'complete' ? <CheckCircle className="h-3 w-3 text-success" /> : <span className="w-3 h-3 border rounded-full border-muted" />} {r}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="flex items-center gap-2">
                      {step.status === 'pending' && step.level === (company?.verification_level || 1) + 1 && (
                        <Button size="sm">Iniciar verificação</Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 border rounded-lg bg-blue/50">
                <h4 className="font-medium mb-2">Benefícios por nível</h4>
                <div className="grid md:grid-cols-4 gap-4 text-body-sm">
                  <div><p className="font-medium">Nível 1</p><p className="text-muted-foreground">Perfil público, listagens básicas, 3 leads/mês</p></div>
                  <div><p className="font-medium">Nível 2</p><p className="text-muted-foreground">Listagens ilimitadas, contacto directo, PDF propostas</p></div>
                  <div><p className="font-medium">Nível 3</p><p className="text-muted-foreground">Destaque no marketplace, analytics, Match Score prioritário</p></div>
                  <div><p className="font-medium">Nível 4</p><p className="text-muted-foreground">Badge 'Auditado', prioridade em disputas, acesso a financiamento preferencial</p></div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="billing">
          <div className="grid lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Plano Atual</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 border rounded-lg bg-primary/5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">Professional</h3>
                      <p className="text-body-sm text-muted-foreground">$29/mês • Faturação mensal</p>
                    </div>
                    <Badge variant="success">Ativo</Badge>
                  </div>
                  <ul className="space-y-2 text-body-sm">
                    <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-success" />Listagens ilimitadas</li>
                    <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-success" />Contacto directo</li>
                    <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-success" />Analytics básicas</li>
                    <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-success" />Destaque no marketplace</li>
                    <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-success" />Suporte prioritário</li>
                    <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-success" />Intelligence add-on disponível</li>
                  </ul>
                  <Button className="w-full">Gerir subscrição</Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Faturas Recentes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { date: '2024-01-15', amount: 29, status: 'Pago', method: 'Cartão' },
                    { date: '2023-12-15', amount: 29, status: 'Pago', method: 'Cartão' },
                    { date: '2023-11-15', amount: 29, status: 'Pago', method: 'Transferência' },
                  ].map((invoice, i) => (
                    <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">Fatura #{i + 1001}</p>
                        <p className="text-body-sm text-muted-foreground">{formatRelativeTime(invoice.date)} • {invoice.method}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-medium">${invoice.amount}</span>
                        <Badge variant={invoice.status === 'Pago' ? 'success' : 'warning'}>{invoice.status}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="integrations">
          <Card>
            <CardHeader>
              <CardTitle>Integrações e API</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                {[
                  { name: 'API Keys', desc: 'Chaves de acesso à API REST', status: 'configured', action: 'Gerir' },
                  { name: 'Webhooks', desc: 'Notificações em tempo real para eventos', status: 'not_configured', action: 'Configurar' },
                  { name: 'WhatsApp Business', desc: 'Integração com WhatsApp Business API', status: 'not_configured', action: 'Configurar' },
                  { name: 'ERP/CRM', desc: 'Sincronização com sistemas externos', status: 'not_configured', action: 'Configurar' },
                  { name: 'Pagamentos', desc: 'Flutterwave, Stripe, M-Pesa', status: 'not_configured', action: 'Configurar' },
                  { name: 'Logística', desc: 'Cotação e tracking multi-transportador', status: 'not_configured', action: 'Configurar' },
                ].map((integration) => (
                  <div key={integration.name} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">{integration.name}</p>
                      <p className="text-body-sm text-muted-foreground">{integration.desc}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={integration.status === 'configured' ? 'success' : 'warning'}>
                        {integration.status === 'configured' ? 'Configurado' : 'Não configurado'}
                      </Badge>
                      <Button variant="outline" size="sm">{integration.action}</Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}