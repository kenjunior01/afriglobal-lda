import { useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MessageCircle, Loader2, LockKeyhole } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { profileChatAccountPath } from '@/lib/profile-chat';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

export default function ProfileConversationButton({ profileId, kind, name }: { profileId: string; kind: 'shopper' | 'seller'; name: string }) {
  const { user, loading } = useAuth();
  const { lang } = useLang();
  const navigate = useNavigate();
  const location = useLocation();
  const identity = useRef(user?.id);
  identity.current = user?.id;
  const [busy, setBusy] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const en = lang === 'en';
  const openChat = async () => {
    if (!user) { setAccountOpen(true); return; }
    const caller = user.id;
    setBusy(true);
    try {
      const { data, error } = await supabase.rpc('open_profile_conversation', { _profile_id: profileId, _kind: kind });
      if (identity.current !== caller) return;
      if (error || !data) {
        toast.error(error?.message.includes('own profile') ? (en ? 'This is your own profile.' : 'Este é o seu próprio perfil.') : (en ? 'Unable to open this conversation. Please try again.' : 'Não foi possível abrir esta conversa. Tente novamente.'));
        return;
      }
      navigate(`/mensagens/${data}`);
    } catch { if (identity.current === caller) toast.error(en ? 'Unable to open this conversation.' : 'Não foi possível abrir esta conversa.'); }
    finally { setBusy(false); }
  };
  const next = location.pathname + location.search;
  return <>
    <Button className="w-full sm:w-auto gap-2" disabled={busy || loading} onClick={openChat}>
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageCircle className="h-4 w-4" />}
      {busy ? (en ? 'Opening…' : 'A abrir…') : (en ? 'Chat' : 'Conversar')}
    </Button>
    <Dialog open={accountOpen} onOpenChange={setAccountOpen}>
      <DialogContent className="max-w-sm">
        <DialogHeader><LockKeyhole className="h-6 w-6 text-primary mb-2" /><DialogTitle>{en ? 'An account is required' : 'É necessário ter uma conta'}</DialogTitle><DialogDescription className="break-words">{en ? `Register or sign in to chat privately with ${name}.` : `Registe-se ou entre na sua conta para conversar em privado com ${name}.`}</DialogDescription></DialogHeader>
        <Button onClick={() => navigate(profileChatAccountPath(next, true))}>{en ? 'Create account' : 'Criar conta'}</Button>
        <Button variant="outline" onClick={() => navigate(profileChatAccountPath(next, false))}>{en ? 'I already have an account' : 'Já tenho conta'}</Button>
      </DialogContent>
    </Dialog>
  </>;
}