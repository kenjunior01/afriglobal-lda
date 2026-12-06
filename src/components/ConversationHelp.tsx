import { useRef, useState, useEffect } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { useLang } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';

export default function ConversationHelp({ conversationId, onUse }: { conversationId: string; onUse: (text: string) => void }) {
  const { lang } = useLang();
  const { user } = useAuth();
  const en = lang === 'en';
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const identity = useRef(user?.id); identity.current = user?.id;
  const lock = useRef(false);
  useEffect(() => { setAnswer(''); setQuestion(''); setError(''); setOpen(false); }, [user?.id, conversationId]);
  async function ask(value = question) {
    if (lock.current || !user) return;
    const owner = user.id;
    lock.current = true; setBusy(true); setError(''); setAnswer('');
    try {
      const { data, error } = await supabase.functions.invoke('conversation-ai', { body: { action: 'suggestion', conversationId, question: value.trim(), language: lang } });
      if (error) {
        const details = error instanceof FunctionsHttpError ? await error.context.text() : error.message;
        console.warn('Conversation suggestion unavailable', details);
        throw new Error();
      }
      if (!data?.suggestion) throw new Error();
      if (identity.current === owner) setAnswer(data.suggestion);
    } catch { if (identity.current === owner) setError(en ? 'AI is unavailable now. Your conversation has not changed.' : 'A IA está indisponível agora. A conversa não foi alterada.'); }
    finally { lock.current = false; setBusy(false); }
  }
  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger asChild><Button variant="outline" size="sm"><Sparkles className="h-4 w-4" />{en ? 'AI help' : 'Ajuda da IA'}</Button></DialogTrigger>
    <DialogContent className="sm:max-w-2xl max-h-[85dvh] overflow-y-auto">
      <DialogHeader><DialogTitle>{en ? 'AfriGlobal · negotiation assistant' : 'AfriGlobal · assistente de negociação'}</DialogTitle><DialogDescription>{en ? 'When you request help, NVIDIA processes up to 30 recent text messages from this conversation. The answer is visible only to you until you share it. Avoid sensitive data.' : 'Ao pedir ajuda, a NVIDIA processa até 30 mensagens de texto recentes desta conversa. A resposta fica visível só para si até a partilhar. Evite dados sensíveis.'}</DialogDescription></DialogHeader>
      <div className="flex flex-wrap gap-2">{(en ? ['Suggest a reply', 'What remains to be agreed?', 'Check risks in the agreement'] : ['Sugere uma resposta', 'O que falta combinar?', 'Verifica riscos no acordo']).map(value => <Button key={value} size="sm" variant="secondary" disabled={busy} onClick={() => { setQuestion(value); void ask(value); }}>{value}</Button>)}</div>
      <Textarea aria-label={en ? 'Question for AI' : 'Pergunta à IA'} value={question} onChange={event => setQuestion(event.target.value)} maxLength={1000} placeholder={en ? 'What would you like to clarify?' : 'O que pretende esclarecer?'} />
      <Button disabled={busy || !question.trim()} onClick={() => void ask()}>{busy ? <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" /> : <Sparkles className="h-4 w-4" />}{busy ? (en ? 'Consulting NVIDIA…' : 'A consultar NVIDIA…') : (en ? 'Ask NVIDIA' : 'Pedir ajuda à NVIDIA')}</Button>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {answer && <div className="space-y-3 border-t border-border pt-4"><div className="prose prose-sm dark:prose-invert max-w-none break-words overflow-x-auto"><ReactMarkdown remarkPlugins={[remarkGfm]}>{answer}</ReactMarkdown></div><p className="text-xs text-muted-foreground">{en ? 'AI can be wrong. It does not confirm payment, delivery or change the order. Review before sharing.' : 'A IA pode errar. Não confirma pagamento, entrega nem altera a encomenda. Reveja antes de partilhar.'}</p><Button variant="outline" onClick={() => { onUse(answer); setOpen(false); }}>{en ? 'Add to draft' : 'Colocar no rascunho'}</Button></div>}
    </DialogContent>
  </Dialog>;
}