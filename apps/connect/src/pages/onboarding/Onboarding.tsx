import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@afriglobal/ui/components/ui/Card';
import { Input } from '@afriglobal/ui/components/ui/Input';
import { Label } from '@afriglobal/ui/components/ui/Label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@afriglobal/ui/components/ui/Select';
import { Textarea } from '@afriglobal/ui/components/ui/Textarea';
import { FileUpload } from '@afriglobal/ui/components/ui/FileUpload';
import { Checkbox } from '@afriglobal/ui/components/ui/Checkbox';
import { Separator } from '@afriglobal/ui/components/ui/Separator';
import { cn } from '@afriglobal/ui/lib/utils';
import { MapPin, Loader2 } from 'lucide-react';
import { googleMaps } from '@/lib/integrations/googleMaps';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/hooks/useAuthStore';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

const accountSchema = z.object({
  accountType: z.enum(['company', 'investor', 'service_provider', 'freelancer']),
  fullName: z.string().min(2, 'Nome completo deve ter pelo menos 2 caracteres'),
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'Mínimo 8 caracteres').regex(/[A-Z]/, 'Deve conter pelo menos uma maiúscula').regex(/[0-9]/, 'Deve conter pelo menos um número'),
  confirmPassword: z.string(),
  terms: z.boolean().refine(val => val === true, 'Deve aceitar os termos'),
}).refine(data => data.password === data.confirmPassword, {
  message: 'As palavras-passe não coincidem',
  path: ['confirmPassword'],
});

const companySchema = z.object({
  name: z.string().min(2, 'Nome da empresa é obrigatório'),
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
});

const verificationSchema = z.object({
  idDocument: z.any().optional(),
  selfie: z.any().optional(),
  businessLicense: z.any().optional(),
  taxCertificate: z.any().optional(),
});

const commercialSchema = z.object({
  certifications: z.array(z.string()).optional(),
  capacity: z.string().optional(),
  markets: z.array(z.string()).optional(),
  needs: z.array(z.string()).optional(),
});

type AccountForm = z.infer<typeof accountSchema>;
type CompanyForm = z.infer<typeof companySchema>;
type VerificationForm = z.infer<typeof verificationSchema>;
type CommercialForm = z.infer<typeof commercialSchema>;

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

const steps = [
  { id: 0, title: 'Conta', desc: 'Tipo de conta e credenciais', icon: User },
  { id: 1, title: 'Empresa', desc: 'Dados da sua empresa', icon: Building2 },
  { id: 2, title: 'Verificação', desc: 'Documentos e identidade', icon: Shield },
  { id: 3, title: 'Comercial', desc: 'Perfil de negócio', icon: Package },
  { id: 4, title: 'Conclusão', desc: 'Revisão e ativação', icon: Check },
];

// Address Autocomplete Component using Google Maps Places API
function AddressAutocomplete({
  value,
  onChange,
  onPlaceSelect,
  placeholder,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  onPlaceSelect?: (place: any) => void;
  placeholder?: string;
  disabled?: boolean;
}) {
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (!window.google?.maps?.places) {
      // Google Maps not loaded yet
      return;
    }
  }, []);

  const handleInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value;
    onChange(input);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (input.length < 3) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const predictions = await googleMaps.getPlacePredictions(input, {
          componentRestrictions: { country: 'af' },
          types: ['geocode', 'establishment'],
        });
        setSuggestions(predictions);
        setShowSuggestions(predictions.length > 0);
      } catch (error) {
        console.error('Erro ao buscar endereços:', error);
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 300);
  };

  const handleSelect = async (place: any) => {
    setShowSuggestions(false);
    onChange(place.formatted_address);
    if (onPlaceSelect) {
      try {
        const details = await googleMaps.getPlaceDetails(place.place_id);
        if (details) onPlaceSelect(details);
      } catch (error) {
        console.error('Erro ao obter detalhes do lugar:', error);
      }
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (inputRef.current && !inputRef.current.contains(e.target as Node) &&
          suggestionsRef.current && !suggestionsRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative">
      <div className="relative">
        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          ref={inputRef}
          id="address"
          value={value}
          onChange={handleInputChange}
          onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
          placeholder={placeholder}
          disabled={disabled}
          className="pl-10 pr-10"
        />
        {loading && (
          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
        )}
      </div>
      {showSuggestions && suggestions.length > 0 && (
        <div
          ref={suggestionsRef}
          className="absolute z-50 mt-1 w-full max-h-60 overflow-y-auto rounded-lg border bg-popover text-popover-foreground shadow-lg"
        >
          {suggestions.map((prediction, index) => (
            <button
              key={index}
              onClick={() => handleSelect(prediction)}
              className="w-full px-3 py-2 text-left hover:bg-accent transition-colors"
            >
              <p className="font-medium">{prediction.name}</p>
              <p className="text-body-xs text-muted-foreground truncate">{prediction.formatted_address}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Onboarding() {
  const navigate = useNavigate();
  const { setProfile, setCompany, user } = useAuthStore();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [accountType, setAccountType] = useState<'company' | 'investor' | 'service_provider' | 'freelancer'>('company');

  const accountForm = useForm<z.infer<typeof accountSchema>>({
    resolver: zodResolver(accountSchema),
    defaultValues: { accountType: 'company', terms: false },
  });

  const companyForm = useForm<z.infer<typeof companySchema>>({
    resolver: zodResolver(companySchema),
    defaultValues: { size: 'micro', country: 'MZ' },
  });

  const verificationForm = useForm<z.infer<typeof verificationSchema>>({
    resolver: zodResolver(verificationSchema),
  });

  const commercialForm = useForm<z.infer<typeof commercialSchema>>({
    resolver: zodResolver(commercialSchema),
  });

  const watchAccountType = accountForm.watch('accountType');
  const watchCompanyCountry = companyForm.watch('country');

  const isLastStep = currentStep === steps.length - 1;
  const isFirstStep = currentStep === 0;

  const nextStep = async () => {
    if (currentStep === 0) {
      const valid = await accountForm.trigger();
      if (!valid) return;
      setCurrentStep(1);
    } else if (currentStep === 1) {
      if (watchAccountType === 'company') {
        const valid = await companyForm.trigger();
        if (!valid) return;
      }
      setCurrentStep(2);
    } else if (currentStep === 2) {
      const valid = await verificationForm.trigger();
      if (!valid) return;
      setCurrentStep(3);
    } else if (currentStep === 3) {
      const valid = await commercialForm.trigger();
      if (!valid) return;
      setCurrentStep(4);
    } else if (currentStep === 4) {
      await submitAll();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  };

  const submitAll = async () => {
    setLoading(true);
    try {
      const accountData = accountForm.getValues();
      const companyData = companyForm.getValues();
      const commercialData = commercialForm.getValues();

      // Sign up user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: accountData.email,
        password: accountData.password,
        options: {
          data: {
            full_name: accountData.fullName,
            account_type: accountData.accountType,
            company_name: companyData.name,
          },
          emailRedirectTo: `${window.location.origin}/auth`,
        },
      });

      if (authError) throw authError;

      if (authData.user) {
        // Create profile
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: authData.user.id,
            full_name: accountData.fullName,
            email: accountData.email,
            account_type: accountData.accountType,
            verification_level: 1,
          });

        if (profileError) throw profileError;

        // Create company if applicable
        if (watchAccountType === 'company') {
          const slug = companyData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
          const { data: company, error: companyError } = await supabase
            .from('companies')
            .insert({
              user_id: authData.user.id,
              name: companyData.name,
              legal_name: companyData.legalName,
              tax_id: companyData.taxId,
              country_code: companyData.country,
              sector: companyData.sector,
              size: companyData.size,
              description: companyData.description,
              website: companyData.website,
              phone: companyData.phone,
              email: companyData.email,
              address: companyData.address,
              city: companyData.city,
              slug: slug,
              verification_level: 1,
            })
            .select()
            .single();

          if (companyError) throw companyError;

          // Update profile with company_id
          await supabase
            .from('profiles')
            .update({ company_id: company.id })
            .eq('id', authData.user.id);
        }

        toast.success('Conta criada com sucesso! Verifique o seu email para confirmar.');
        navigate('/onboarding?step=complete');
      }
    } catch (err: any) {
      toast.error(err.message || 'Erro ao criar conta');
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <Card>
            <CardHeader>
              <CardTitle>Criar a sua conta</CardTitle>
              <CardDescription>Escolha o tipo de conta e defina as credenciais de acesso</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={accountForm.handleSubmit(() => {})} className="space-y-5">
                <div className="space-y-3">
                  <Label>Tipo de conta</Label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { value: 'company', label: 'Empresa', desc: 'Quero comprar/vender produtos', icon: Building2 },
                      { value: 'investor', label: 'Investidor', desc: 'Procuro oportunidades de investimento', icon: DollarSign },
                      { value: 'service_provider', label: 'Prestador de Serviços', desc: 'Ofereço serviços B2B', icon: Globe },
                      { value: 'freelancer', label: 'Freelancer/Consultor', desc: 'Ofereço consultoria especializada', icon: User },
                    ].map((type) => (
                      <button
                        key={type.value}
                        type="button"
                        onClick={() => { accountForm.setValue('accountType', type.value); setAccountType(type.value); }}
                        className={cn(
                          'p-4 border-2 rounded-xl text-left transition-all',
                          watchAccountType === type.value
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-primary/50'
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-primary/10 text-primary">{type.icon}</div>
                          <div>
                            <p className="font-medium">{type.label}</p>
                            <p className="text-body-xs text-muted-foreground">{type.desc}</p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fullName">Nome completo *</Label>
                  <Input id="fullName" error={accountForm.formState.errors.fullName?.message} {...accountForm.register('fullName')} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email profissional *</Label>
                  <Input id="email" type="email" error={accountForm.formState.errors.email?.message} {...accountForm.register('email')} />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="password">Palavra-passe *</Label>
                    <Input id="password" type="password" error={accountForm.formState.errors.password?.message} {...accountForm.register('password')} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirmar palavra-passe *</Label>
                    <Input id="confirmPassword" type="password" error={accountForm.formState.errors.confirmPassword?.message} {...accountForm.register('confirmPassword')} />
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Checkbox {...accountForm.register('terms')} id="terms" />
                  <Label htmlFor="terms" className="text-body-sm text-muted-foreground mt-1">
                    Aceito os <a href="/terms" className="text-primary hover:underline">Termos de Serviço</a> e a <a href="/privacy" className="text-primary hover:underline">Política de Privacidade</a>
                  </Label>
                </div>
              </form>
            </CardContent>
          </Card>
        );

      case 1:
        if (watchAccountType !== 'company') {
          return (
            <Card>
              <CardHeader>
                <CardTitle>{watchAccountType === 'investor' ? 'Perfil de Investidor' : 'Perfil Profissional'}</CardTitle>
                <CardDescription>Complete as informações do seu perfil</CardDescription>
              </CardHeader>
              <CardContent>
                <form className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="investorFocus">Foco de investimento</Label>
                    <Select defaultValue="fintech">
                      <SelectTrigger><SelectValue placeholder="Selecionar..." /></SelectTrigger>
                      <SelectContent>
                        {['fintech', 'agritech', 'logistics', 'healthtech', 'edtech', 'ecommerce', 'saas', 'marketplace', 'energy', 'other'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ticketSize">Ticket médio (USD)</Label>
                    <Select defaultValue="100k-500k">
                      <SelectTrigger><SelectValue placeholder="Selecionar..." /></SelectTrigger>
                      <SelectContent>
                        {['<50k', '50k-100k', '100k-500k', '500k-1M', '1M-5M', '>5M'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="geoFocus">Geografia de interesse</Label>
                    <Select multiple defaultValue={['MZ']}>
                      <SelectTrigger><SelectValue placeholder="Selecionar países..." /></SelectTrigger>
                      <SelectContent>
                        {countries.map(c => <SelectItem key={c.code} value={c.code}>{c.name} ({c.code})</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bio">Bio profissional</Label>
                    <textarea rows={4} className="w-full rounded-lg border border-input bg-background px-3 py-2 text-body placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent" />
                  </div>
                </form>
              </CardContent>
            </Card>
          );
        }
        return (
          <Card>
            <CardHeader>
              <CardTitle>Dados da Empresa</CardTitle>
              <CardDescription>Informações legais e comerciais da sua empresa</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome comercial *</Label>
                  <Input id="name" error={companyForm.formState.errors.name?.message} {...companyForm.register('name')} />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="legalName">Nome legal (razão social)</Label>
                    <Input id="legalName" placeholder="AgroExport Moçambique Lda" {...companyForm.register('legalName')} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="taxId">NUIT / NIF</Label>
                    <Input id="taxId" placeholder="123456789" {...companyForm.register('taxId')} />
                  </div>
                </div>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="country">País *</Label>
                    <Select
                      value={watchCompanyCountry}
                      onValueChange={(v) => companyForm.setValue('country', v)}
                      error={companyForm.formState.errors.country?.message}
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
                      value={companyForm.watch('sector')}
                      onValueChange={(v) => companyForm.setValue('sector', v)}
                      error={companyForm.formState.errors.sector?.message}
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
                      value={companyForm.watch('size')}
                      onValueChange={(v) => companyForm.setValue('size', v)}
                      error={companyForm.formState.errors.size?.message}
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
                  <textarea rows={3} className="w-full rounded-lg border border-input bg-background px-3 py-2 text-body placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent" {...companyForm.register('description')} />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="website">Website</Label>
                    <Input id="website" type="url" placeholder="https://empresa.com" {...companyForm.register('website')} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Telefone</Label>
                    <Input id="phone" placeholder="+258 84 000 0000" {...companyForm.register('phone')} />
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email de contacto</Label>
                    <Input id="email" type="email" placeholder="contacto@empresa.com" {...companyForm.register('email')} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Endereço</Label>
                    <AddressAutocomplete
                      value={companyForm.watch('address')}
                      onChange={(value) => companyForm.setValue('address', value)}
                      onPlaceSelect={(place) => {
                        if (place.address_components) {
                          const components = googleMaps.formatAddressComponents(place.address_components);
                          if (components.city) companyForm.setValue('city', components.city);
                          if (components.country) {
                            const country = countries.find(c => c.name === components.country || c.code === components.country);
                            if (country) companyForm.setValue('country', country.code);
                          }
                        }
                      }}
                      placeholder="Comece a digitar o endereço..."
                      disabled={companyForm.formState.isSubmitting}
                    />
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">Cidade</Label>
                    <Input id="city" placeholder="Maputo" {...companyForm.register('city')} />
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        );

      case 2:
        return (
          <Card>
            <CardHeader>
              <CardTitle>Verificação de Identidade</CardTitle>
              <CardDescription>Carregue os documentos necessários para verificação</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid md:grid-cols-2 gap-4">
                <FileUpload
                  label="Documento de identificação (BI/Passaporte) *"
                  accept="image/*,application/pdf"
                  maxSize={5 * 1024 * 1024}
                  onFilesChange={([file]) => verificationForm.setValue('idDocument', file)}
                  value={verificationForm.watch('idDocument') ? [verificationForm.watch('idDocument')] : []}
                  onRemove={() => verificationForm.setValue('idDocument', undefined)}
                />
                <FileUpload
                  label="Selfie com documento (liveness) *"
                  accept="image/*"
                  maxSize={5 * 1024 * 1024}
                  onFilesChange={([file]) => verificationForm.setValue('selfie', file)}
                  value={verificationForm.watch('selfie') ? [verificationForm.watch('selfie')] : []}
                  onRemove={() => verificationForm.setValue('selfie', undefined)}
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <FileUpload
                  label="Licença de atividade / Alvará *"
                  accept="image/*,application/pdf"
                  maxSize={10 * 1024 * 1024}
                  onFilesChange={([file]) => verificationForm.setValue('businessLicense', file)}
                  value={verificationForm.watch('businessLicense') ? [verificationForm.watch('businessLicense')] : []}
                  onRemove={() => verificationForm.setValue('businessLicense', undefined)}
                />
                <FileUpload
                  label="Certidão de registo / NUIT *"
                  accept="image/*,application/pdf"
                  maxSize={10 * 1024 * 1024}
                  onFilesChange={([file]) => verificationForm.setValue('taxCertificate', file)}
                  value={verificationForm.watch('taxCertificate') ? [verificationForm.watch('taxCertificate')] : []}
                  onRemove={() => verificationForm.setValue('taxCertificate', undefined)}
                />
              </div>
              <div className="p-4 border rounded-lg bg-blue/50">
                <h4 className="font-medium mb-2">Próximos passos</h4>
                <ul className="text-body-sm text-muted-foreground space-y-1">
                  <li>• Os documentos serão analisados em até 48h úteis</li>
                  <li>• Receberá notificação por email e WhatsApp quando concluído</li>
                  <li>• Nível 2 será atribuído automaticamente após aprovação</li>
                  <li>• Para Nível 3, agendaremos videochamada de verificação</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        );

      case 3:
        return (
          <Card>
            <CardHeader>
              <CardTitle>Perfil Comercial</CardTitle>
              <CardDescription>Configure o seu perfil para receber matches relevantes</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label>Certificações da empresa</Label>
                <Select
                  multiple
                  value={commercialForm.watch('certifications')}
                  onValueChange={(v) => commercialForm.setValue('certifications', v)}
                >
                  <SelectTrigger><SelectValue placeholder="Selecionar certificações..." /></SelectTrigger>
                  <SelectContent>
                    {['HACCP', 'ISO 9001', 'ISO 14001', 'ISO 22000', 'GlobalGAP', 'Orgânico', 'Fair Trade', 'Rainforest Alliance', 'UTZ', 'BRC', 'IFS', 'FSSC 22000', 'Halal', 'Kosher'].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="capacity">Capacidade de produção/fornecimento</Label>
                <textarea rows={3} className="w-full rounded-lg border border-input bg-background px-3 py-2 text-body placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent" placeholder="Ex: 500 ton/mês de milho, armazenagem 2000 ton, lead time 14 dias..." {...commercialForm.register('capacity')} />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Mercados-alvo (países onde quer atuar)</Label>
                  <Select
                    multiple
                    value={commercialForm.watch('markets')}
                    onValueChange={(v) => commercialForm.setValue('markets', v)}
                  >
                    <SelectTrigger><SelectValue placeholder="Selecionar países..." /></SelectTrigger>
                    <SelectContent>
                      {countries.map((c) => <SelectItem key={c.code} value={c.code}>{c.name} ({c.code})</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Necessidades de negócio</Label>
                  <Select
                    multiple
                    value={commercialForm.watch('needs')}
                    onValueChange={(v) => commercialForm.setValue('needs', v)}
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
        );

      case 4:
        return (
          <Card>
            <CardHeader>
              <CardTitle>Revisão e Conclusão</CardTitle>
              <CardDescription>Confira os dados e ative a sua conta</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="font-medium">Conta</h4>
                  <dl className="space-y-2 text-body-sm">
                    <div className="flex justify-between"><dt className="text-muted-foreground">Tipo</dt><dd className="font-medium">{accountForm.watch('accountType')}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted-foreground">Nome</dt><dd className="font-medium">{accountForm.watch('fullName')}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted-foreground">Email</dt><dd className="font-medium">{accountForm.watch('email')}</dd></div>
                  </dl>
                </div>
                <div className="space-y-3">
                  <h4 className="font-medium">{watchAccountType === 'company' ? 'Empresa' : 'Perfil Profissional'}</h4>
                  <dl className="space-y-2 text-body-sm">
                    {watchAccountType === 'company' ? (
                      <div>
                        <div className="flex justify-between"><dt className="text-muted-foreground">Nome</dt><dd className="font-medium">{companyForm.watch('name')}</dd></div>
                        <div className="flex justify-between"><dt className="text-muted-foreground">País</dt><dd>{countries.find(c => c.code === companyForm.watch('country'))?.name}</dd></div>
                        <div className="flex justify-between"><dt className="text-muted-foreground">Setor</dt><dd>{sectors.find(s => s.value === companyForm.watch('sector'))?.label}</dd></div>
                        <div className="flex justify-between"><dt className="text-muted-foreground">Tamanho</dt><dd>{sizes.find(s => s.value === companyForm.watch('size'))?.label}</dd></div>
                      </div>
                    ) : (
                      <div>
                        <div className="flex justify-between"><dt className="text-muted-foreground">Foco</dt><dd>{'Investimento / Serviços'}</dd></div>
                      </div>
                    )}
                  </dl>
                </div>
              </div>

              <div className="p-4 border rounded-lg bg-blue/50">
                <h4 className="font-medium mb-2">Próximos passos após submissão</h4>
                <ol className="text-body-sm text-muted-foreground space-y-1 list-decimal list-inside">
                  <li>Conta criada — verifique o email para confirmar</li>
                  <li>Documentos enviados para verificação (análise em 48h)</li>
                  <li>Perfil comercial ativado no marketplace</li>
                  <li>Primeiros matches inteligentes no feed diário</li>
                  <li>Comece a receber oportunidades relevantes</li>
                </ol>
              </div>

              <div className="flex gap-3">
                <Button type="button" variant="outline" onClick={() => setCurrentStep(3)}>
                  <ArrowLeft className="h-4 w-4 mr-2" />Voltar
                </Button>
                <Button type="button" onClick={submitAll} loading={loading} className="flex-1">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  {isLastStep ? 'Criar conta e ativar' : 'Próximo'}
                  {!isLastStep && <ArrowRight className="h-4 w-4 ml-2" />}
                </Button>
              </div>
            </CardContent>
          </Card>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Progress */}
      <div className="flex items-center justify-between">
        {steps.map((step, i) => (
          <div key={i} className="flex flex-col items-center">
            <div className={cn(
              'w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-colors',
              i < currentStep ? 'bg-primary text-primary-foreground' :
              i === currentStep ? 'bg-primary/10 text-primary' :
              'bg-muted text-muted-foreground'
            )}>
              {i < currentStep ? <Check className="h-5 w-5" /> : step.icon}
            </div>
            <span className={cn('text-body-xs mt-1', i <= currentStep ? 'text-foreground' : 'text-muted-foreground')}>
              {step.title}
            </span>
            {i < steps.length - 1 && (
              <div className={cn('absolute top-5 left-[60px] w-[calc(100%-12px)] h-1', i < currentStep ? 'bg-primary' : 'bg-muted')} />
            )}
          </div>
        ))}
      </div>

      {renderStep()}

      <div className="flex justify-between">
        <Button type="button" variant="outline" onClick={prevStep} disabled={isFirstStep}>
          <ArrowLeft className="h-4 w-4 mr-2" />Voltar
        </Button>
        <Button onClick={nextStep} loading={loading} disabled={isLastStep && loading}>
          {currentStep === steps.length - 1 ? 'Concluir onboarding' : 'Próximo'}
          {!isLastStep && <ArrowRight className="h-4 w-4 ml-2" />}
        </Button>
      </div>
    </div>
  );
}