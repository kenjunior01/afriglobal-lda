import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useEnglishCopy } from '@/lib/english-copy';
import { validContactCode } from '@/lib/chat-actions';

export default function ChatContactDialog() {
  const tr = useEnglishCopy();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [own, setOwn] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!open) return;
    let active = true;
    supabase.rpc('get_chat_contact_code').then(({ data, error }) => {
      if (!active) return;
      if (error) toast.error(tr('Não foi possível obter o seu código.')); else setOwn(data || '');
    });
    return () => { active = false; };
  }, [open, tr]);
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button variant="outline"><UserPlus />{tr('Contacto')}</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>{tr('Conversar por contacto')}</DialogTitle></DialogHeader>
    <p className="text-sm text-muted-foreground">{tr('Partilhe o seu código apenas com quem quer conversar. Não é preciso divulgar telefone ou email.')}</p>
    <div className="flex gap-2"><Input readOnly value={own} aria-label={tr('O meu código de contacto')} /><Button size="icon" variant="outline" disabled={!own} aria-label={tr('Copiar código')} onClick={async () => { try { await navigator.clipboard.writeText(own); toast.success(tr('Código copiado')); } catch { toast.error(tr('Não foi possível copiar.')); } }}><Copy /></Button></div>
    <Input value={code} onChange={e => setCode(e.target.value)} placeholder={tr('Código recebido do contacto')} aria-label={tr('Código recebido do contacto')} maxLength={36} />
    <Button disabled={busy || !validContactCode(code)} onClick={async () => { setBusy(true); try { const { data, error } = await supabase.rpc('open_contact_conversation', { _code: code.trim() }); if (error || !data) throw new Error(); setOpen(false); setCode(''); navigate(`/mensagens/${data}`); } catch { toast.error(tr('Contacto indisponível. Verifique o código.')); } finally { setBusy(false); } }}>{tr('Abrir conversa')}</Button>
  </DialogContent></Dialog>;
}