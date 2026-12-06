import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { oauthReturnPath } from '@/lib/oauth-return-path';
import { registrationDestination, registrationOptions, registrationPurpose, requiresIdentityPhotos, type RegistrationPurpose } from '@/lib/service-registration';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Truck, ShieldCheck, Bell, Lock, ShoppingBag, Store, UserRound, Check, Info } from 'lucide-react';
import heroImg from '@/assets/hero-convoy.jpg';
import AuthBackground from '@/components/AuthBackground';
import BrandLogo from '@/components/BrandLogo';

const AuthPage = () => {
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupName, setSignupName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [tab, setTab] = useState(() => new URLSearchParams(window.location.search).get('mode') === 'signup' ? 'signup' : 'login');
  const [purpose, setPurpose] = useState<RegistrationPurpose>(() => {
    const next = new URLSearchParams(window.location.search).get('next');
    return next === '/compras/painel' ? 'shopper' : next === '/mercado/painel' ? 'seller' : 'customer';
  });
  const [confirmationEmail, setConfirmationEmail] = useState('');
  const { signIn, signUp, signInWithProvider, user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextParam = searchParams.get('next');
  const [savedDestination] = useState(() => sessionStorage.getItem('afriglobal-auth-next') || localStorage.getItem('afriglobal-auth-next'));
  const returnTo = nextParam ? oauthReturnPath(nextParam) : tab === 'signup' ? registrationDestination(purpose) : savedDestination ? oauthReturnPath(savedDestination) : '/conta';
  const selectedOption = registrationOptions[purpose];
  const rememberDestination = () => {
    sessionStorage.setItem('afriglobal-auth-next', returnTo);
    localStorage.setItem('afriglobal-auth-next', returnTo);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const { error } = await signIn(loginEmail, loginPassword);
      if (error) toast({ title: 'Erro ao entrar', description: error.message, variant: 'destructive' });
      else navigate(returnTo);
    } catch {
      toast({ title: 'Não foi possível entrar', description: 'Verifique a ligação e tente novamente.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgot = async () => {
    if (!loginEmail) {
      toast({ title: 'Escreva o seu email', description: 'Indique o email da sua conta para receber o link.', variant: 'destructive' });
      return;
    }
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(loginEmail, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) {
      toast({ title: 'Erro', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Link enviado!', description: 'Verifique o seu email para definir uma nova palavra-passe.' });
    }
    } catch {
      toast({ title: 'Não foi possível enviar o link', description: 'Tente novamente.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleProvider = async (provider: 'google' | 'apple' | 'microsoft' | 'lovable') => {
    rememberDestination();
    setIsLoading(true);
    try {
      const { error } = await signInWithProvider(provider);
      if (error) toast({ title: 'Erro ao entrar', description: error.message, variant: 'destructive' });
    } catch {
      toast({ title: 'Não foi possível entrar', description: 'Tente novamente.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };
  const handleGoogle = () => handleProvider('google');

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    rememberDestination();
    try {
      const { error, hasSession } = await signUp(signupEmail, signupPassword, signupName, '/auth', purpose);
      if (error) toast({ title: 'Erro no registo', description: error.message, variant: 'destructive' });
      else if (!hasSession) setConfirmationEmail(signupEmail);
    } catch {
      toast({ title: 'Não foi possível criar a conta', description: 'Verifique a ligação e tente novamente.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    sessionStorage.removeItem('afriglobal-auth-next');
    localStorage.removeItem('afriglobal-auth-next');
    const destination = !nextParam && !savedDestination && tab !== 'signup' ? registrationDestination(registrationPurpose(user.user_metadata?.registration_purpose)) : returnTo;
    navigate(destination, { replace: true });
  }, [user, returnTo, navigate]);

  return (
    <div className="min-h-screen bg-background grid lg:grid-cols-2">
      <div className="relative hidden lg:block overflow-hidden">
        <img src={heroImg} alt="Camiões da Afri Global numa estrada de Moçambique" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-secondary via-secondary/60 to-transparent" />
        <div className="absolute bottom-0 p-10 text-secondary-foreground space-y-4">
          <h2 className="font-display text-4xl font-bold leading-tight">Envios e compras<br /><span className="text-primary">com confiança.</span></h2>
          <ul className="space-y-2 text-sm">
            {[[Truck, 'Acompanhe os seus envios em tempo real'], [ShieldCheck, 'Personal shoppers verificados'], [Bell, 'Avisos automáticos no telemóvel']].map(([I, t]: any) => (
              <li key={t} className="flex items-center gap-2"><I className="w-4 h-4 text-primary" />{t}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="relative flex items-center justify-center p-4 overflow-hidden">
<AuthBackground mode={tab === 'signup' ? 'signup' : 'login'} />
      <div className="relative w-full max-w-md">
        <Button variant="ghost" onClick={() => navigate('/')} className="mb-4 rounded-full">
          <ArrowLeft className="w-4 h-4 mr-2" /> Voltar
        </Button>
        <Card className="border-border/60 rounded-3xl shadow-xl bg-card/90 backdrop-blur">
          <CardHeader className="text-center">
            <BrandLogo variant="auth" className="mx-auto mb-3" />
            <CardTitle className="font-display text-2xl">Bem-vindo à Afri Global</CardTitle>
            <CardDescription>{tab === 'signup' ? `Registo de ${selectedOption.label.toLowerCase()}` : 'Entre na sua conta de cliente, shopper ou vendedor'}</CardDescription>
          </CardHeader>
          <CardContent>
            {tab === 'signup' && (
              <fieldset className="mb-4 space-y-2">
                <legend className="text-sm font-medium text-foreground mb-2">Como quer participar?</legend>
                <div className="grid grid-cols-3 gap-2">
                  {([{ id: 'customer', label: 'Cliente', icon: UserRound }, { id: 'shopper', label: 'Shopper', icon: ShoppingBag }, { id: 'seller', label: 'Vendedor', icon: Store }] as const).map(({ id, label, icon: Icon }) => (
                    <Button key={id} type="button" variant={purpose === id ? 'default' : 'outline'} className="h-auto flex-col gap-1 py-3 px-2" aria-pressed={purpose === id} onClick={() => setPurpose(id)} disabled={isLoading}>
                      <Icon className="w-4 h-4" />{label}
                    </Button>
                  ))}
                </div>
                <div className="space-y-3 border-l-2 border-primary pl-3 py-2" aria-live="polite">
                  <p className="text-sm font-semibold text-foreground">{selectedOption.summary}</p>
                  <ul className="space-y-1.5">
                    {selectedOption.benefits.map(benefit => <li key={benefit} className="flex gap-2 text-xs text-muted-foreground"><Check className="w-3.5 h-3.5 shrink-0 text-primary" />{benefit}</li>)}
                  </ul>
                  <p className="text-xs text-muted-foreground"><strong className="text-foreground">Dados necessários: </strong>{selectedOption.requirements}</p>
                  <p className="text-xs text-muted-foreground"><strong className="text-foreground">Próximos passos: </strong>{selectedOption.next}</p>
                  {requiresIdentityPhotos(purpose) && <p className="text-xs text-muted-foreground flex gap-2"><ShieldCheck className="w-4 h-4 shrink-0 text-secondary" />Documentos privados. Criar a conta não atribui o selo Verificado.</p>}
                </div>
                <p className="text-xs text-muted-foreground">Uma conta pode comprar e também candidatar-se a shopper ou vendedor, com verificação separada.</p>
              </fieldset>
            )}
            <Button type="button" variant="outline" className="w-full mb-4" onClick={handleGoogle} disabled={isLoading}>
              <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.09 3.57-5.16 3.57-8.81z"/>
                <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.87-3c-1.07.72-2.44 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.29v3.1A12 12 0 0 0 12 24z"/>
                <path fill="#FBBC05" d="M5.27 14.28a7.2 7.2 0 0 1 0-4.56v-3.1H1.29a12 12 0 0 0 0 10.76l3.98-3.1z"/>
                <path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44A11.97 11.97 0 0 0 12 0 12 12 0 0 0 1.29 6.62l3.98 3.1C6.22 6.88 8.87 4.77 12 4.77z"/>
              </svg>
              Continuar com Google
            </Button>
            <p className="text-xs text-muted-foreground mb-4 flex gap-2"><Info className="w-4 h-4 shrink-0" />{tab === 'signup' ? 'Estas opções criam ou abrem a mesma conta AfriGlobal. Para shoppers e vendedores, a verificação continua depois de entrar.' : 'Use o método associado à sua conta. A janela seguinte pertence ao serviço escolhido.'}</p>
            <div className="grid grid-cols-2 gap-2 -mt-2 mb-4">
              <Button type="button" variant="outline" onClick={() => handleProvider('apple')} disabled={isLoading}>
                <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.37 12.6c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.48.83-.72 0-1.82-.81-3-.79-1.54.02-2.96.9-3.76 2.28-1.6 2.78-.41 6.9 1.15 9.16.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.78.74 2.99.72 1.24-.02 2.02-1.12 2.77-2.23.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.38-.92-2.4-3.65zM14.1 5.86c.63-.77 1.06-1.83.94-2.89-.91.04-2.02.61-2.67 1.37-.58.67-1.1 1.76-.96 2.8 1.02.08 2.06-.52 2.69-1.28z"/></svg>
                Apple
              </Button>
              <Button type="button" variant="outline" onClick={() => handleProvider('microsoft')} disabled={isLoading}>
                <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" aria-hidden="true"><path fill="#F25022" d="M1 1h10v10H1z"/><path fill="#7FBA00" d="M13 1h10v10H13z"/><path fill="#00A4EF" d="M1 13h10v10H1z"/><path fill="#FFB900" d="M13 13h10v10H13z"/></svg>
                Microsoft
              </Button>
            </div>
            <div className="relative mb-4">
              <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">ou com email</span>
              </div>
            </div>
            <Tabs value={tab} onValueChange={setTab}>
              <TabsList className="w-full">
                <TabsTrigger value="login" className="flex-1">Entrar</TabsTrigger>
                <TabsTrigger value="signup" className="flex-1">Registar</TabsTrigger>
              </TabsList>
              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-4 mt-4">
                  <Input type="email" placeholder="Email" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} required />
                  <Input type="password" placeholder="Password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} required />
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? 'A entrar...' : 'Entrar'}
                  </Button>
                  <Button type="button" variant="link" onClick={handleForgot} disabled={isLoading} className="w-full text-xs">
                    Esqueci a palavra-passe
                  </Button>
                </form>
              </TabsContent>
              <TabsContent value="signup">
                {confirmationEmail ? <div role="status" className="py-4 space-y-3 text-sm"><h3 className="font-semibold">Confirme o seu email</h3><p className="text-muted-foreground">Enviámos um link para {confirmationEmail}. Abra-o para continuar o registo de {selectedOption.label.toLowerCase()}. Verifique também o spam.</p><Button variant="outline" onClick={() => setConfirmationEmail('')}>Voltar ao registo</Button></div> : (
                <form onSubmit={handleSignup} className="space-y-4 mt-4">
                  <Input placeholder="Nome completo" value={signupName} onChange={e => setSignupName(e.target.value)} required />
                  <Input type="email" placeholder="Email" value={signupEmail} onChange={e => setSignupEmail(e.target.value)} required />
                  <Input type="password" placeholder="Password (mín. 6 caracteres)" value={signupPassword} onChange={e => setSignupPassword(e.target.value)} required minLength={6} />
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? 'A registar...' : `Criar conta de ${selectedOption.label.toLowerCase()}`}
                  </Button>
                </form>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
        <p className="text-center text-[11px] text-muted-foreground mt-4 flex items-center justify-center gap-1"><Lock className="w-3 h-3" />Ligação segura · Ao continuar aceita os <a href="/termos" className="text-primary">Termos</a></p>
      </div>
      </div>
    </div>
  );
};

export default AuthPage;
