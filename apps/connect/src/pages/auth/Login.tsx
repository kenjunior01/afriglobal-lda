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
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel } from '@afriglobal/ui/components/ui/AlertDialog';
import { Eye, EyeOff, Loader2, Mail, Lock, User, AlertCircle } from 'lucide-react';
import { cn } from '@afriglobal/ui/lib/utils';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/hooks/useAuthStore';
import { toast } from 'sonner';

const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
  remember: z.boolean().optional(),
});

type LoginForm = z.infer<typeof loginSchema>;

export function Login() {
  const navigate = useNavigate();
  const { setUser, setSession, setProfile, setCompany } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { remember: true },
  });

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    setError(null);

    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (authError) throw authError;

      if (authData.session) {
        setSession(authData.session);
        setUser(authData.user);

        // Fetch profile and company
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authData.user.id)
          .single();

        if (profile) {
          setProfile(profile);

          const { data: company } = await supabase
            .from('companies')
            .select('*')
            .eq('id', profile.company_id)
            .single();

          if (company) setCompany(company);
        }

        toast.success('Bem-vindo de volta!');
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Erro ao iniciar sessão. Verifique as credenciais.');
      toast.error(err.message || 'Erro ao iniciar sessão');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-heading-lg font-bold text-foreground mb-6">
            <span className="text-primary">AfriGlobal</span> Connect
          </Link>
          <h1 className="text-display-sm font-bold text-foreground">Iniciar sessão</h1>
          <p className="text-body text-muted-foreground mt-2">Aceda à sua conta e comece a fazer negócios em África</p>
        </div>

        <Card className="shadow-lg">
          <CardHeader className="text-center">
            <CardTitle>Entrar na sua conta</CardTitle>
            <CardDescription>Use email e palavra-passe ou continue com um fornecedor</CardDescription>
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
                <span className="bg-card px-2">Ou continue com email</span>
              </div>
            </div>

            {/* Email/Password form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="voce@empresa.com"
                  autoComplete="email"
                  error={errors.email?.message}
                  leftIcon={<Mail className="h-4 w-4" />}
                  {...register('email')}
                  disabled={loading}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Palavra-passe</Label>
                  <Link to="/forgot-password" className="text-body-sm text-primary hover:underline">
                    Esqueceu a palavra-passe?
                  </Link>
                </div>
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  autoComplete="current-password"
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
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox {...register('remember')} />
                  <span className="text-body-sm text-muted-foreground">Lembrar-me</span>
                </label>
              </div>

              <Button type="submit" className="w-full" size="lg" loading={loading}>
                {loading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : null}
                Iniciar sessão
              </Button>
            </form>

            <p className="text-center text-body-sm text-muted-foreground">
              Não tem conta?{' '}
              <Link to="/register" className="text-primary font-medium hover:underline">
                Criar conta gratuita
              </Link>
            </p>
          </CardContent>
        </Card>

        <p className="text-center text-body-xs text-muted-foreground mt-6 max-w-sm mx-auto">
          Ao continuar, concorda com os nossos{' '}
          <Link to="/terms" className="underline hover:text-foreground">Termos de Serviço</Link>{' '}
          e{' '}
          <Link to="/privacy" className="underline hover:text-foreground">Política de Privacidade</Link>.
        </p>
      </div>
    </div>
  );
}