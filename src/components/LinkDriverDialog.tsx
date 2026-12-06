import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const messages: Record<string, string> = {
  forbidden: 'Só administradores podem ligar contas.',
  invalid_email: 'Escreva um email válido.',
  driver_not_found: 'Motorista não encontrado.',
  account_not_found: 'Não existe conta confirmada com esse email. O motorista deve criar conta e confirmar o email primeiro.',
  already_linked: 'Essa conta já está ligada a outro motorista.',
};

const LinkDriverDialog = ({ driver, onClose, onDone }: { driver: { id: string; full_name: string } | null; onClose: () => void; onDone: () => void }) => {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!driver) return;
    setBusy(true);
    const { data, error } = await supabase.rpc('admin_link_driver', { _driver_id: driver.id, _email: email.trim() });
    setBusy(false);
    if (error) return toast.error('Erro ao ligar conta');
    if (data !== 'ok') return toast.error(messages[data as string] || 'Não foi possível ligar');
    toast.success(`Conta ligada a ${driver.full_name}. Já pode abrir /motorista.`);
    setEmail(''); onDone(); onClose();
  };

  return (
    <Dialog open={!!driver} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Ligar conta — {driver?.full_name}</DialogTitle>
          <DialogDescription>
            1. O motorista cria conta no site e confirma o email. 2. Escreva aqui esse email. 3. Ele entra e abre Conta → Motorista. Ele só verá os envios que lhe atribuir.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <Input type="email" required maxLength={255} placeholder="email@exemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Button type="submit" className="w-full" disabled={busy}>{busy ? 'A ligar...' : 'Ligar conta'}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default LinkDriverDialog;
