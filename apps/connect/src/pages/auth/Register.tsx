import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { Input } from '@afriglobal/ui/components/ui/Input';
import { Label } from '@afriglobal/ui/components/ui/Label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@afriglobal/ui/components/ui/Card';
import { Separator } from '@afriglobal/ui/components/ui/Separator';
import { Checkbox } from '@afriglobal/ui/components/ui/Checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@afriglobal/ui/components/ui/Select';
import { Loader2, Mail, Lock, User, Building2, Shield, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { cn } from '@afriglobal/ui/lib/utils';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/hooks/useAuthStore';
import { toast } from 'sonner';

const registerSchema = z.object({
  fullName: z.string().min(2, 'Nome completo deve ter pelo menos 2 caracteres'),
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'Mínimo 8 caracteres').regex(/[A-Z]/, 'Deve conter pelo menos uma maiúscula').regex(/[0-9]/, 'Deve conter pelo menos um número'),
  confirmPassword: z.string(),
  companyName: z.string().min(2, 'Nome da empresa é obrigatório'),
  country: z.string().min(2, 'Selecione o país'),
  sector: z.string().min(2, 'Selecione o setor'),
  terms: z.boolean().refine(val => val === true, 'Deve aceitar os termos'),
}).refine(data => data.password === data.confirmPassword, {
  message: 'As palavras-passe não coincidem',
  path: ['confirmPassword'],
});

type RegisterForm = z.infer<typeof registerSchema>;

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
  { code: 'CF', name: 'República Centro-Africana' },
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

export function Register() {
  const navigate = useNavigate();
  const { setUser, setSession, setProfile, setCompany } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { terms: false },
  });

  const password = watch('password');

  const onSubmit = async (data: RegisterForm) => {
    setLoading(true);
    setError(null);

    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            full_name: data.fullName,
            company_name: data.companyName,
            country: data.country,
            sector: data.sector,
          },
          emailRedirectTo: `${window.location.origin}/auth`,
        },
      });

      if (authError) throw authError;

      if (authData.user) {
        // Profile and company will be created via database trigger or onboarding
        toast.success('Conta criada! Verifique o seu email para confirmar.');
        navigate('/onboarding');
      }
    } catch (err: any) {
      setError(err.message || 'Erro ao criar conta. Tente novamente.');
      toast.error(err.message || 'Erro ao criar conta');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-heading-lg font-bold text-foreground mb-6">
            <span className="text-primary">AfriGlobal</span> Connect
          </Link>
          <h1 className="text-display-sm font-bold text-foreground">Criar conta gratuita</h1>
          <p className="text-body text-muted-foreground mt-2">Junte-se a milhares de empresas a fazer negócios em África</p>
        </div>

        <Card className="shadow-lg">
          <CardHeader className="text-center">
            <CardTitle>Registar nova empresa</CardTitle>
            <CardDescription>Preencha os dados abaixo. A verificação será feita no onboarding.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-body-sm">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Social login */}
            <div className="grid grid-cols-3 gap-3">
              {['google', 'apple', 'microsoft'].map((provider) => (
                <Button
                  key={provider}
                  variant="outline"
                  onClick={() => supabase.auth.signInWithOAuth({ provider: provider as any, options: { redirectTo: `${window.location.origin}/auth` } })}
                  disabled={loading}
                >
                  {provider.charAt(0).toUpperCase() + provider.slice(1)}
                </Button>
              ))}
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <Separator />
              </div>
              <div className="relative flex justify-center text-xs uppercase text-muted-foreground">
                <span className="bg-card px-2">Ou registe com email</span>
              </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {/* Personal info */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Nome completo</Label>
                  <Input
                    id="fullName"
                    placeholder="João Silva"
                    autoComplete="name"
                    error={errors.fullName?.message}
                    leftIcon={<User className="h-4 w-4" />}
                    {...register('fullName')}
                    disabled={loading}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email profissional</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="joao@empresa.com"
                    autoComplete="email"
                    error={errors.email?.message}
                    leftIcon={<Mail className="h-4 w-4" />}
                    {...register('email')}
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Company info */}
              <div className="space-y-2">
                <Label htmlFor="companyName">Nome da empresa</Label>
                <Input
                  id="companyName"
                  placeholder="AgroExport Moçambique Lda"
                  autoComplete="organization"
                  error={errors.companyName?.message}
                  leftIcon={<Building2 className="h-4 w-4" />}
                  {...register('companyName')}
                  disabled={loading}
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="country">País</Label>
                  <Select
                    value={watch('country')}
                    onValueChange={(v) => register('country').onChange({ target: { value: v } })}
                    error={errors.country?.message}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecionar país" />
                    </SelectTrigger>
                    <SelectContent>
                      {countries.map((c) => (
                        <SelectItem key={c.code} value={c.code}>{c.name} ({c.code})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sector">Setor principal</Label>
                  <Select
                    value={watch('sector')}
                    onValueChange={(v) => register('sector').onChange({ target: { value: v } })}
                    error={errors.sector?.message}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecionar setor" />
                    </SelectTrigger>
                    <SelectContent>
                      {sectors.map((s) => (
                        <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label htmlFor="password">Palavra-passe</Label>
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Mín. 8 caracteres, 1 maiúscula, 1 número"
                  autoComplete="new-password"
                  error={errors.password?.message}
                  leftIcon={<Lock className="h-4 w-4" />}
                  rightIcon={
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-muted-foreground hover:text-foreground"
                      aria-label={showPassword ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  }
                  {...register('password')}
                  disabled={loading}
                />
                {password && (
                  <div className="text-body-xs text-muted-foreground">
                    Força: <span className={password.length >= 12 ? 'text-success' : password.length >= 8 ? 'text-warning' : 'text-destructive'}>
                      {password.length >= 12 ? 'Forte' : password.length >= 8 ? 'Média' : 'Fraca'}
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirmar palavra-passe</Label>
                <Input
                  id="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Repita a palavra-passe"
                  autoComplete="new-password"
                  error={errors.confirmPassword?.message}
                  leftIcon={<Lock className="h-4 w-4" />}
                  rightIcon={
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  }
                  {...register('confirmPassword')}
                  disabled={loading}
                />
              </div>

              {/* Terms */}
              <div className="flex items-start gap-2">
                <Checkbox
                  {...register('terms')}
                  error={errors.terms?.message}
                  id="terms"
                />
                <Label htmlFor="terms" className="text-body-sm text-muted-foreground mt-1">
                  Aceito os <Link to="/terms" className="text-primary hover:underline">Termos de Serviço</Link>, <Link to="/privacy" className="text-primary hover:underline">Política de Privacidade</Link> e confirmo que represento legalmente a empresa acima.
                </Label>
              </div>

              <Button type="submit" className="w-full" size="lg" loading={loading}>
                {loading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : null}
                Criar conta e continuar para onboarding
              </Button>
            </form>

            <p className="text-center text-body-sm text-muted-foreground">
              Já tem conta?{' '}
              <Link to="/login" className="text-primary font-medium hover:underline">
                Iniciar sessão
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}