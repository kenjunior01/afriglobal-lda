import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { openConversation, type ConversationKind } from '@/lib/conversations';
import { useEnglishCopy } from '@/lib/english-copy';
export default function OrderConversationButton({ kind, reference, title }: { kind: ConversationKind; reference: string; title: string }) {
  const tr = useEnglishCopy();
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  return <Button size="sm" variant="outline" disabled={busy} onClick={async () => { setBusy(true); try { navigate(`/mensagens/${await openConversation(kind, reference, title)}`); } catch { toast.error(tr('Conversa indisponível ou sem autorização.')); } finally { setBusy(false); } }}><MessageCircle className="h-4 w-4" />{tr('Conversar')}</Button>;
}