import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft } from 'lucide-react';

const ResetPasswordPage = () => {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [isRecovery, setIsRecovery] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    // Recovery links arrive with type=recovery in the URL hash
    if (window.location.hash.includes('type=recovery')) {
      setIsRecovery(true);
    }
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') setIsRecovery(true);
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      toast({ title: 'As palavras-passe não coincidem', variant: 'destructive' });
      return;
    }
    setIsLoading(true);
    try {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      toast({ title: 'Erro ao atualizar', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Palavra-passe atualizada!', description: 'Pode agora usar a nova palavra-passe.' });
      navigate('/conta');
    }
    } catch {
      toast({ title: 'Não foi possível atualizar', description: 'Verifique a ligação e tente novamente.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Button variant="ghost" onClick={() => navigate('/auth')} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" /> Voltar
        </Button>
        <Card className="border-border/60">
          <CardHeader className="text-center">
            <CardTitle className="font-display text-2xl">Nova palavra-passe</CardTitle>
            <CardDescription>
              {isRecovery
                ? 'Defina a sua nova palavra-passe.'
                : 'Link inválido ou expirado. Peça um novo link na página de entrada.'}
            </CardDescription>
          </CardHeader>
          {isRecovery && (
            <CardContent>
              <form onSubmit={handleUpdate} className="space-y-4">
                <Input type="password" placeholder="Nova palavra-passe (mín. 6 caracteres)" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
                <Input type="password" placeholder="Confirmar palavra-passe" value={confirm} onChange={e => setConfirm(e.target.value)} required minLength={6} />
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? 'A guardar...' : 'Guardar nova palavra-passe'}
                </Button>
              </form>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
