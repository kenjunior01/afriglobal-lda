import { useEffect, useState } from 'react';
import { ExternalLink, ImageIcon, Sparkles } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';
import { useEnglishCopy } from '@/lib/english-copy';
import { useLang } from '@/contexts/LanguageContext';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';

export default function ConversationImage({ attachment, onUseSummary }: { attachment: Tables<'conversation_attachments'>; onUseSummary: (summary: string) => void }) {
  const tr = useEnglishCopy();
  const { lang } = useLang();
  const [url, setUrl] = useState('');
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [analysis, setAnalysis] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    setUrl(''); setAnalysis(''); setError('');
    supabase.storage.from('conversation-files').createSignedUrl(attachment.path, 300).then(({ data, error }) => {
      if (!alive) return;
      if (error || !data) setError(tr('Não foi possível abrir esta imagem.'));
      else setUrl(data.signedUrl);
    });
    return () => { alive = false; };
  }, [attachment.path, tr]);

  async function analyze() {
    setBusy(true); setError(''); setAnalysis('');
    try {
      const { data, error } = await supabase.functions.invoke('conversation-ai', { body: { action: 'image', conversationId: attachment.conversation_id, attachmentId: attachment.id, ...(question.trim() ? { question: question.trim() } : {}), language: lang } });
      if (error || !data?.analysis) throw new Error();
      setAnalysis(data.analysis);
    } catch { setError(tr('Não foi possível analisar agora. A imagem e a conversa permanecem inalteradas.')); }
    finally { setBusy(false); }
  }

  return <div className="max-w-full space-y-2">
    {url ? <button type="button" className="block max-w-full overflow-hidden rounded-md border border-border bg-background" title={tr('Abrir imagem')} onClick={() => window.open(url, '_blank', 'noopener,noreferrer')}><img src={url} alt={attachment.file_name} className="max-h-64 max-w-full object-contain" loading="lazy" /></button> : <div className="flex items-center gap-2 rounded-md border border-border p-3 text-sm"><ImageIcon />{error || tr('A carregar imagem…')}</div>}
    <p className="flex items-center gap-1 break-all text-xs">{attachment.file_name}<ExternalLink className="h-3 w-3 shrink-0" /></p>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button variant="outline" size="sm"><Sparkles />{tr('Analisar imagem com IA')}</Button></DialogTrigger>
      <DialogContent className="max-h-[88dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader><DialogTitle>{tr('Análise privada da imagem')}</DialogTitle><DialogDescription>{tr('Ao analisar, autoriza o processamento desta imagem pela NVIDIA. Não use BI, selfies, palavras-passe ou dados sensíveis.')}</DialogDescription></DialogHeader>
        {url && <img src={url} alt={attachment.file_name} className="max-h-72 w-full rounded-md border border-border object-contain" />}
        <div><Label htmlFor={`image-question-${attachment.id}`}>{tr('O que quer verificar? (opcional)')}</Label><Textarea id={`image-question-${attachment.id}`} value={question} onChange={event => setQuestion(event.target.value)} maxLength={500} placeholder={tr('Ex.: há sinais visíveis de dano na embalagem?')} /></div>
        <Button disabled={busy || !url} onClick={analyze}><Sparkles />{busy ? tr('A analisar com NVIDIA…') : tr('Analisar agora')}</Button>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {analysis && <section className="space-y-3 rounded-md border border-border bg-muted/30 p-4"><h3 className="font-semibold">{tr('Observações da IA')}</h3><p className="whitespace-pre-wrap break-words text-sm">{analysis}</p><p className="text-xs text-muted-foreground">{tr('A IA pode errar. Isto não comprova autenticidade, pagamento, segurança, entrega ou estado real; confirme por inspeção humana.')}</p><Button variant="outline" onClick={() => { onUseSummary(`${tr('Análise de imagem por IA — rever antes de confirmar')}:\n${analysis}`); setOpen(false); }}>{tr('Colocar resumo no texto')}</Button></section>}
      </DialogContent>
    </Dialog>
  </div>;
}
