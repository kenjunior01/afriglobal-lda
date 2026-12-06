import { useEnglishCopy } from '@/lib/english-copy';
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Mail } from 'lucide-react';

const interests = [['geral', 'Novidades'], ['shopper', 'Ser shopper'], ['empresas', 'Empresas']] as const;

const NewsletterSignup = () => {
  const tr = useEnglishCopy();
  const [email, setEmail] = useState('');
  const [interest, setInterest] = useState<string>('geral');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean) || clean.length > 255) return toast.error(tr("Email inválido"));
    setBusy(true);
    const { error } = await supabase.from('newsletter_subscribers').insert({ email: clean, interest });
    setBusy(false);
    if (error && error.code !== '23505') return toast.error(tr("Não foi possível inscrever"));
    setDone(true);
  };

  if (done) return <p className="text-sm opacity-90">{tr("Obrigado! Está inscrito na nossa newsletter.")}</p>;
  return (
    <form onSubmit={submit} className="space-y-2">
      <p className="text-sm font-semibold flex items-center gap-1.5"><Mail className="w-4 h-4" />Newsletter</p>
      <p className="text-xs opacity-70">{tr("Rotas, novas viagens de shoppers e notícias de logística.")}</p>
      <div className="flex flex-wrap gap-1.5">
        {interests.map(([k, l]) => (
          <Button type="button" variant="ghost" size="sm" key={k} aria-pressed={interest === k} onClick={() => setInterest(k)} className={`h-auto px-2.5 py-1 text-[11px] border ${interest === k ? 'bg-primary border-primary text-primary-foreground' : 'border-secondary-foreground/30'}`}>{tr(l)}</Button>
        ))}
      </div>
      <div className="flex gap-2">
        <Input type="email" required maxLength={255} placeholder={tr("O seu email")} value={email} onChange={(e) => setEmail(e.target.value)} className="bg-background text-foreground" />
        <Button type="submit" disabled={busy}>{tr("Inscrever")}</Button>
      </div>
    </form>
  );
};

export default NewsletterSignup;
