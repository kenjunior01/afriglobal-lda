import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@afriglobal/ui/components/ui/Card';
import { Input } from '@afriglobal/ui/components/ui/Input';
import { Label } from '@afriglobal/ui/components/ui/Label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@afriglobal/ui/components/ui/Select';
import { Textarea } from '@afriglobal/ui/components/ui/Textarea';
import { FileUpload } from '@afriglobal/ui/components/ui/FileUpload';
import { Badge } from '@afriglobal/ui/components/ui/Badge';
import { Separator } from '@afriglobal/ui/components/ui/Separator';
import { Plus, Building2, Globe, Package, DollarSign, Shield, Check } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/hooks/useAuthStore';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const listingSchema = z.object({
  type: z.enum(['buy', 'sell', 'partnership', 'investment', 'service']),
  title: z.string().min(5, 'Título deve ter pelo menos 5 caracteres').max(100),
  description: z.string().min(20, 'Descrição deve ter pelo menos 20 caracteres').max(2000),
  sector: z.string().min(2, 'Selecione o setor'),
  subSector: z.string().optional(),
  targetCountries: z.array(z.string()).min(1, 'Selecione pelo menos um país-alvo'),
  volumeMin: z.number().optional(),
  volumeMax: z.number().optional(),
  volumeUnit: z.string().min(1, 'Unidade de volume obrigatória'),
  priceMin: z.number().optional(),
  priceMax: z.number().optional(),
  currency: z.string().min(3, 'Moeda obrigatória'),
  incoterms: z.string().optional(),
  paymentTerms: z.string().optional(),
  certificationsRequired: z.array(z.string()).optional(),
  urgency: z.enum(['low', 'medium', 'high']),
});

type ListingForm = z.infer<typeof listingSchema>;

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

const currencies = ['USD', 'EUR', 'MZN', 'KES', 'GHS', 'NGN', 'ZAR', 'AOA', 'RWF', 'TZS', 'UGX', 'ZMW', 'MWK', 'BWP', 'NAD', 'SZL', 'LSL', 'MUR', 'SCR', 'KMF', 'CVE', 'STN', 'XOF', 'XAF', 'DJF', 'ERN', 'ETB', 'SOS', 'SDG', 'SSP', 'EGP', 'LYD', 'TND', 'DZD', 'MAD', 'MRU'];

const volumeUnits = ['toneladas', 'kg', 'litros', 'm³', 'unidades', 'contentores', 'hectares', 'metros', 'kWh', 'MW'];

const certifications = ['HACCP', 'ISO 9001', 'ISO 14001', 'ISO 22000', 'GlobalGAP', 'Orgânico', 'Fair Trade', 'Rainforest Alliance', 'UTZ', 'BRC', 'IFS', 'FSSC 22000', 'Halal', 'Kosher', 'Outro'];

const typeLabels: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  buy: { label: 'Procuro (Buy)', icon: <Package className="h-4 w-4" />, color: 'destructive' },
  sell: { label: 'Ofereço (Sell)', icon: <Package className="h-4 w-4" />, color: 'success' },
  partnership: { label: 'Parceria/JV', icon: <Shield className="h-4 w-4" />, color: 'primary' },
  investment: { label: 'Investimento', icon: <DollarSign className="h-4 w-4" />, color: 'warning' },
  service: { label: 'Serviço', icon: <Globe className="h-4 w-4" />, color: 'info' },
};

export function CreateListing() {
  const { company } = useAuthStore();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ListingForm>({
    resolver: zodResolver(listingSchema),
    defaultValues: {
      type: 'sell',
      volumeUnit: 'toneladas',
      currency: 'USD',
      urgency: 'medium',
      targetCountries: [],
      certificationsRequired: [],
    },
  });

  const selectedType = watch('type');

  const onSubmit = async (data: ListingForm) => {
    if (!company) {
      toast.error('Empresa não encontrada');
      return;
    }

    setLoading(true);
    try {
      const { data: listing, error } = await supabase
        .from('opportunities')
        .insert({
          company_id: company.id,
          ...data,
          status: 'active',
        })
        .select()
        .single();

      if (error) throw error;

      toast.success('Oportunidade criada com sucesso!');
      window.location.href = `/marketplace/${listing.id}`;
    } catch (err: any) {
      toast.error(err.message || 'Erro ao criar oportunidade');
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { label: 'Tipo', icon: <Package className="h-4 w-4" /> },
    { label: 'Detalhes', icon: <Building2 className="h-4 w-4" /> },
    { label: 'Mercado', icon: <Globe className="h-4 w-4" /> },
    { label: 'Comercial', icon: <DollarSign className="h-4 w-4" /> },
    { label: 'Revisão', icon: <Check className="h-4 w-4" /> },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Progress */}
      <div className="flex items-center justify-between">
        {steps.map((step, i) => (
          <div key={i} className="flex flex-col items-center">
            <div className={cn(
              'w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-colors',
              i < activeStep ? 'bg-primary text-primary-foreground' :
              i === activeStep ? 'bg-primary/10 text-primary' :
              'bg-muted text-muted-foreground'
            )}>
              {i < activeStep ? <Check className="h-5 w-5" /> : step.icon}
            </div>
            <span className={cn('text-body-xs mt-1', i <= activeStep ? 'text-foreground' : 'text-muted-foreground')}>
              {step.label}
            </span>
            {i < steps.length - 1 && (
              <div className={cn('absolute top-5 left-[60px] w-[calc(100%-12px)] h-1', i < activeStep ? 'bg-primary' : 'bg-muted')} />
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Step 1: Type */}
        {activeStep === 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Tipo de Oportunidade</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(typeLabels).map(([key, value]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => { setValue('type', key as any); setActiveStep(1); }}
                    className={cn(
                      'p-4 border-2 rounded-xl transition-all text-left',
                      watch('type') === key
                        ? `border-${value.color} bg-${value.color}/5`
                        : 'border-border hover:border-primary/50'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn('p-2 rounded-lg', `bg-${value.color}/10 text-${value.color}`)}>
                        {value.icon}
                      </div>
                      <span className="font-medium">{value.label}</span>
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Details */}
        {activeStep === 1 && (
          <Card>
            <CardHeader>
              <CardTitle>Detalhes da Oportunidade</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Título *</Label>
                <Input
                  id="title"
                  placeholder="Ex: Procuro comprador de milho 500 ton/mês Malawi"
                  error={errors.title?.message}
                  {...register('title')}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Descrição detalhada *</Label>
                <Textarea
                  id="description"
                  placeholder="Descreva o produto/serviço, especificações técnicas, condições de entrega, certificações necessárias, prazos..."
                  rows={6}
                  error={errors.description?.message}
                  {...register('description')}
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="sector">Setor principal *</Label>
                  <Select
                    value={watch('sector')}
                    onValueChange={(v) => setValue('sector', v)}
                    error={errors.sector?.message}
                  >
                    <SelectTrigger><SelectValue placeholder="Selecionar setor" /></SelectTrigger>
                    <SelectContent>
                      {sectors.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subSector">Sub-setor</Label>
                  <Input id="subSector" placeholder="Ex: Cereais, Frutas, Logística rodoviária..." {...register('subSector')} />
                </div>
              </div>
              <Button type="button" variant="outline" onClick={() => setActiveStep(2)} className="w-full">
                Próximo: Mercado <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Market */}
        {activeStep === 2 && (
          <Card>
            <CardHeader>
              <CardTitle>Mercados-Alvo e Volume</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Países-alvo *</Label>
                <Select
                  multiple
                  value={watch('targetCountries')}
                  onValueChange={(v) => setValue('targetCountries', v)}
                  error={errors.targetCountries?.message}
                >
                  <SelectTrigger><SelectValue placeholder="Selecionar países..." /></SelectTrigger>
                  <SelectContent>
                    {countries.map((c) => <SelectItem key={c.code} value={c.code}>{c.name} ({c.code})</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="volumeMin">Volume mínimo</Label>
                  <Input id="volumeMin" type="number" step="0.01" placeholder="0" {...register('volumeMin', { valueAsNumber: true })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="volumeMax">Volume máximo</Label>
                  <Input id="volumeMax" type="number" step="0.01" placeholder="Ilimitado" {...register('volumeMax', { valueAsNumber: true })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="volumeUnit">Unidade *</Label>
                  <Select
                    value={watch('volumeUnit')}
                    onValueChange={(v) => setValue('volumeUnit', v)}
                    error={errors.volumeUnit?.message}
                  >
                    <SelectTrigger><SelectValue placeholder="Unidade" /></SelectTrigger>
                    <SelectContent>
                      {volumeUnits.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Certificações exigidas</Label>
                <Select
                  multiple
                  value={watch('certificationsRequired')}
                  onValueChange={(v) => setValue('certificationsRequired', v)}
                >
                  <SelectTrigger><SelectValue placeholder="Selecionar certificações..." /></SelectTrigger>
                  <SelectContent>
                    {certifications.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-3">
                <Button type="button" variant="outline" onClick={() => setActiveStep(1)}>Voltar</Button>
                <Button type="button" onClick={() => setActiveStep(3)} className="flex-1">Próximo: Comercial</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 4: Commercial */}
        {activeStep === 3 && (
          <Card>
            <CardHeader>
              <CardTitle>Condições Comerciais</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="priceMin">Preço mínimo</Label>
                  <Input id="priceMin" type="number" step="0.01" placeholder="0" {...register('priceMin', { valueAsNumber: true })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="priceMax">Preço máximo</Label>
                  <Input id="priceMax" type="number" step="0.01" placeholder="Ilimitado" {...register('priceMax', { valueAsNumber: true })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currency">Moeda *</Label>
                  <Select
                    value={watch('currency')}
                    onValueChange={(v) => setValue('currency', v)}
                    error={errors.currency?.message}
                  >
                    <SelectTrigger><SelectValue placeholder="Moeda" /></SelectTrigger>
                    <SelectContent>
                      {currencies.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="urgency">Urgência *</Label>
                  <Select
                    value={watch('urgency')}
                    onValueChange={(v) => setValue('urgency', v)}
                    error={errors.urgency?.message}
                  >
                    <SelectTrigger><SelectValue placeholder="Urgência" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Baixa</SelectItem>
                      <SelectItem value="medium">Média</SelectItem>
                      <SelectItem value="high">Alta</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="incoterms">Incoterms</Label>
                  <Select value={watch('incoterms')} onValueChange={(v) => setValue('incoterms', v)}>
                    <SelectTrigger><SelectValue placeholder="Selecionar..." /></SelectTrigger>
                    <SelectContent>
                      {['EXW', 'FCA', 'FAS', 'FOB', 'CFR', 'CIF', 'CPT', 'CIP', 'DAP', 'DPU', 'DDP'].map((i) => <SelectItem key={i} value={i}>{i}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="paymentTerms">Termos de pagamento</Label>
                  <Select value={watch('paymentTerms')} onValueChange={(v) => setValue('paymentTerms', v)}>
                    <SelectTrigger><SelectValue placeholder="Selecionar..." /></SelectTrigger>
                    <SelectContent>
                      {['À vista', '30 dias', '60 dias', '90 dias', 'Carta de Crédito (LC)', 'Documentos contra pagamento (DP)', 'Documentos contra aceite (DA)', 'Factoring', 'Supply Chain Finance'].map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex gap-3">
                <Button type="button" variant="outline" onClick={() => setActiveStep(2)}>Voltar</Button>
                <Button type="button" onClick={() => setActiveStep(4)} className="flex-1">Próximo: Revisão</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 5: Review */}
        {activeStep === 4 && (
          <Card>
            <CardHeader>
              <CardTitle>Revisão e Publicação</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="font-medium">Informações Básicas</h4>
                  <dl className="space-y-2 text-body-sm">
                    <div className="flex justify-between"><dt className="text-muted-foreground">Tipo</dt><dd className="font-medium">{typeLabels[watch('type')]?.label}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted-foreground">Título</dt><dd className="font-medium truncate max-w-[200px]">{watch('title') || '—'}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted-foreground">Setor</dt><dd>{sectors.find(s => s.value === watch('sector'))?.label || '—'}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted-foreground">Sub-setor</dt><dd>{watch('subSector') || '—'}</dd></div>
                  </dl>
                </div>
                <div className="space-y-3">
                  <h4 className="font-medium">Mercado e Volume</h4>
                  <dl className="space-y-2 text-body-sm">
                    <div className="flex justify-between"><dt className="text-muted-foreground">Países</dt><dd>{watch('targetCountries')?.join(', ') || '—'}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted-foreground">Volume</dt><dd>{watch('volumeMin') || 0} - {watch('volumeMax') || '∞'} {watch('volumeUnit')}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted-foreground">Certificações</dt><dd>{watch('certificationsRequired')?.join(', ') || 'Nenhuma'}</dd></div>
                  </dl>
                </div>
                <div className="space-y-3">
                  <h4 className="font-medium">Comercial</h4>
                  <dl className="space-y-2 text-body-sm">
                    <div className="flex justify-between"><dt className="text-muted-foreground">Preço</dt><dd>{watch('priceMin') || 0} - {watch('priceMax') || '∞'} {watch('currency')}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted-foreground">Incoterms</dt><dd>{watch('incoterms') || '—'}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted-foreground">Pagamento</dt><dd>{watch('paymentTerms') || '—'}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted-foreground">Urgência</dt><dd>{watch('urgency')}</dd></div>
                  </dl>
                </div>
                <div className="space-y-3">
                  <h4 className="font-medium">Descrição</h4>
                  <p className="text-body-sm text-muted-foreground line-clamp-3">{watch('description') || '—'}</p>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <Button type="button" variant="outline" onClick={() => setActiveStep(3)}>Voltar</Button>
                <Button type="submit" loading={loading} className="flex-1">Publicar Oportunidade</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Navigation for steps 1-3 */}
        {activeStep > 0 && activeStep < 4 && (
          <div className="flex justify-between">
            <Button type="button" variant="outline" onClick={() => setActiveStep(activeStep - 1)}>Voltar</Button>
            <Button type="button" onClick={() => setActiveStep(activeStep + 1)}>Próximo</Button>
          </div>
        )}
      </form>
    </div>
  );
}