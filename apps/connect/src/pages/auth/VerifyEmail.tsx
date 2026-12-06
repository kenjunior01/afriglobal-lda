import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@afriglobal/ui/components/ui/Card';
import { Loader2, Mail, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

export function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error' | 'idle'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verify = async () => {
      const token = searchParams.get('token');
      const type = searchParams.get('type');

      if (!token) {
        setStatus('error');
        setMessage('Token de verificação inválido ou em falta.');
        return;
      }

      try {
        if (type === 'email_change') {
          const { error } = await supabase.auth.verifyOtp({ token, type: 'email_change' });
          if (error) throw error;
        } else {
          const { error } = await supabase.auth.verifyOtp({ token, type: 'signup' });
          if (error) throw error;
        }

        setStatus('success');
        setMessage(type === 'email_change' 
          ? 'Email alterado com sucesso!'
          : 'Email verificado com sucesso! A sua conta está agora ativa.');
      } catch (err: any) {
        setStatus('error');
        setMessage(err.message || 'Erro ao verificar email. O link pode ter expirado ou ser inválido.');
      }
    };

    verify();
  }, [searchParams]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
        <Card className="w-full max-w-md shadow-lg">
          <CardContent className="p-8 text-center">
            <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary mb-4" />
            <h2 className="text-heading-lg font-semibold mb-2">A verificar o seu email...</h2>
            <p className="text-body text-muted-foreground">Por favor, aguarde enquanto validamos o link.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-heading-lg font-bold text-foreground mb-6">
            <span className="text-primary">AfriGlobal</span> Connect
          </Link>
        </div>

        <Card className="shadow-lg">
          <CardHeader className="text-center">
            {status === 'success' ? (
              <>
                <CheckCircle className="h-12 w-12 text-success mx-auto mb-4" />
                <CardTitle>Email verificado!</CardTitle>
                <CardDescription>{message}</CardDescription>
              </>
            ) : (
              <>
                <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
                <CardTitle>Erro na verificação</CardTitle>
                <CardDescription>{message}</CardDescription>
              </>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            {status === 'success' ? (
              <>
                <Button asChild className="w-full" size="lg">
                  <Link to="/login">Ir para o login</Link>
                </Button>
                <p className="text-center text-body-sm text-muted-foreground">
                  A sua conta está pronta para usar. Faça login para começar.
                </p>
              </>
            ) : (
              <>
                <Button variant="outline" asChild className="w-full">
                  <Link to="/register">Criar nova conta</Link>
                </Button>
                <Button variant="outline" asChild className="w-full">
                  <Link to="/forgot-password">Reenviar email de verificação</Link>
                </Button>
                <p className="text-center text-body-sm text-muted-foreground">
                  O link pode ter expirado. Tente criar uma nova conta ou solicite um novo email.
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}