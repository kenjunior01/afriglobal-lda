import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { Input } from '@afriglobal/ui/components/ui/Input';
import { Label } from '@afriglobal/ui/components/ui/Label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@afriglobal/ui/components/ui/Card';
import { Loader2, Mail, ArrowLeft } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

const forgotSchema = z.object({
  email: z.string().email('Email inválido'),
});

export function ForgotPassword() {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof forgotSchema>>({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async (data: z.infer<typeof forgotSchema>) => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) throw error;

      toast.success('Se o email existir, receberá instruções para redefinir a palavra-passe.');
    } catch (err: any) {
      toast.error(err.message || 'Erro ao enviar email');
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
          <h1 className="text-display-sm font-bold text-foreground">Esqueceu a palavra-passe?</h1>
          <p className="text-body text-muted-foreground mt-2">Insira o seu email para receber instruções de recuperação</p>
        </div>

        <Card className="shadow-lg">
          <CardHeader className="text-center">
            <CardTitle>Recuperar palavra-passe</CardTitle>
            <CardDescription>Enviamos um link para o seu email</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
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

              <Button type="submit" className="w-full" size="lg" loading={loading}>
                {loading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : null}
                Enviar link de recuperação
              </Button>
            </form>

            <p className="text-center text-body-sm text-muted-foreground">
              Lembrou-se da palavra-passe?{' '}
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