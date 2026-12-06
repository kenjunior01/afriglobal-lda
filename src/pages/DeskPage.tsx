import { useEnglishCopy } from '@/lib/english-copy';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, ArrowUp, Loader2, AlertTriangle, FileText, CheckCircle2, MessageCircle, Bookmark } from 'lucide-react';
import PageShell from '@/components/PageShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LanguageContext';
import { cargoGuide } from '@/data/cargoGuide';
import { calculatePrice, cargoTypes, type CargoType } from '@/data/pricingData';
import { requiredDocuments, routeForCity, isDangerous } from '@/data/desk';
import { whatsappLink } from '@/config/company';
import { toast } from 'sonner';
import OrderConversationButton from '@/components/OrderConversationButton';
import { deskFailure, deskFailureNotice, type DeskFailure } from '@/lib/desk-assistant';
import { openConversation } from '@/lib/conversations';

type Msg = { role: 'user' | 'assistant'; content: string };
type F = { description: string; quantity: string; cargo_type: CargoType; origin: string; destination: string; pickup_date: string; weight_kg: string; dimensions: string; pickup_address: string; contact_name: string; contact_phone: string; receiver_name: string; receiver_phone: string };
const empty: F = { description: '', quantity: '', cargo_type: 'carga_geral', origin: 'Maputo', destination: '', pickup_date: '', weight_kg: '', dimensions: '', pickup_address: '', contact_name: '', contact_phone: '', receiver_name: '', receiver_phone: '' };

const DeskPage = () => {
  const tr = useEnglishCopy();
  const { user } = useAuth();
  const { lang } = useLang();
  const nav = useNavigate();
  const [msgs, setMsgs] = useState<Msg[]>([{ role: 'assistant', content: 'Olá! Sou o AfriGlobal Desk. Diga-me o que precisa enviar, por exemplo: "15 caixas de roupa de Maputo para Nampula na próxima semana".' }]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [assistantFailure, setAssistantFailure] = useState<DeskFailure | null>(null);
  const [openingSupport, setOpeningSupport] = useState(false);
  const assistantPaused = assistantFailure === 'credits' || assistantFailure === 'access';
  const [f, setF] = useState<F>(empty);
  const [templates, setTemplates] = useState<{ id: string; name: string; data: F }[]>([]);
  const [done, setDone] = useState<{ id: string; tracking_code: string } | null>(null);

  useEffect(() => {
    if (!user) return;
    supabase.from('shipment_templates').select('id,name,data').order('created_at', { ascending: false }).then(({ data }) => setTemplates((data as never) ?? []));
    supabase.from('profiles').select('full_name').eq('user_id', user.id).maybeSingle().then(({ data }) => { const name = data?.full_name; if (name) setF((p) => ({ ...p, contact_name: p.contact_name || name })); });
  }, [user]);

  const set = (k: keyof F, v: string) => setF((p) => ({ ...p, [k]: v }));

  const send = async (q: string) => {
    if (q.trim().length < 2 || busy || assistantPaused) return;
    const next = [...msgs, { role: 'user' as const, content: q }];
    setMsgs(next); setBusy(true); setAssistantFailure(null);
    try {
    const { data, error } = await supabase.functions.invoke('desk-agent', { body: { messages: next.slice(1).slice(-30), lang } });
    if (error || !data || data.error || typeof data.reply !== 'string') {
      setAssistantFailure(await deskFailure(data, error));
      return;
    }
    setF((p) => {
      const n = { ...p };
      (['description', 'quantity', 'origin', 'destination', 'pickup_date', 'dimensions', 'pickup_address', 'receiver_name', 'receiver_phone'] as const).forEach((k) => { if (data[k]) n[k] = String(data[k]); });
      if (data.cargo_type) n.cargo_type = data.cargo_type;
      if (data.weight_kg) n.weight_kg = String(data.weight_kg); else if (data.weight_guess_kg && !p.weight_kg) n.weight_kg = String(data.weight_guess_kg);
      return n;
    });
    setMsgs([...next, { role: 'assistant', content: data.reply }]); setText('');
    } catch { setAssistantFailure('unavailable'); }
    finally { setBusy(false); }
  };

  const contactSupport = async () => {
    if (!user) return nav('/auth?next=/desk');
    if (openingSupport) return;
    setOpeningSupport(true);
    try { nav(`/mensagens/${await openConversation('support', null, 'Apoio AfriGlobal Desk')}`); }
    catch { toast.error(tr("Não foi possível abrir o apoio. Tente novamente.")); }
    finally { setOpeningSupport(false); }
  };

  const route = routeForCity(f.destination);
  const w = Number(f.weight_kg);
  const price = route && w > 0 ? calculatePrice(route, f.cargo_type, Math.min(150, Math.max(1, Math.round(w))), false) : null;
  const docs = requiredDocuments(f.cargo_type);
  const cargo = cargoTypes.find((c) => c.id === f.cargo_type);
  const ready = w > 0 && f.destination && f.pickup_address && f.contact_name && f.contact_phone && f.receiver_name && f.receiver_phone;

  const confirm = async () => {
    if (!user) return nav('/auth');
    setBusy(true);
    const { data, error } = await supabase.rpc('create_pickup_request', { _d: { ...f, weight_kg: w, estimate_mzn: price?.total ?? null, documents: docs } });
    setBusy(false);
    if (error) return toast.error(error.message);
    setDone(data as { id: string; tracking_code: string });
  };

  const saveTemplate = async () => {
    if (!user) return nav('/auth');
    const name = `${f.origin} → ${f.destination} · ${f.description || cargo?.name}`.slice(0, 80);
    const { data, error } = await supabase.from('shipment_templates').insert({ user_id: user.id, name, data: { ...f, pickup_date: '' } }).select('id,name,data').single();
    if (error) return toast.error(error.message);
    setTemplates((t) => [data as never, ...t]); toast.success(tr("Guardado em envios habituais"));
  };

  const waMsg = `Olá Afri Global! Pedido pelo Desk:\n• ${f.description} ${f.quantity}\n• ${f.origin} → ${f.destination}\n• ${cargo?.name}, ${f.weight_kg} kg ${f.dimensions}\n• Recolha: ${f.pickup_address} ${f.pickup_date}\n• Cliente: ${f.contact_name} ${f.contact_phone}\n• Destinatário: ${f.receiver_name} ${f.receiver_phone}${price?.total ? `\n• Estimativa: ${price.total.toLocaleString('pt-MZ')} MZN` : ''}${done ? `\n• Código: ${done.tracking_code}` : ''}`;

  if (done) return (
    <PageShell title="AfriGlobal Desk">
      <div className="container mx-auto max-w-lg px-4 py-10 text-center space-y-4">
        <CheckCircle2 className="w-14 h-14 text-primary mx-auto" />
        <h2 className="font-display text-2xl font-bold text-foreground">{tr("Recolha pedida")}</h2>
        <p className="text-muted-foreground">{tr("Código de envio")}</p>
        <p className="font-mono text-3xl font-bold text-primary">{done.tracking_code}</p>
        <p className="text-sm text-muted-foreground">{tr("A equipa confirma o preço final e a hora de recolha. Recebe avisos na sua conta e por WhatsApp.")}</p>
        <div className="flex flex-col gap-2">
          <Button asChild><Link to={`/recibo/${done.id}`}><FileText className="w-4 h-4 mr-2" />{tr("Ver recibo / cotação")}</Link></Button>
          <OrderConversationButton kind="pickup" reference={done.id} title={done.tracking_code} />
          <Button variant="outline" asChild><Link to={`/rastrear?code=${done.tracking_code}`}>{tr("Rastrear")}</Link></Button>
        </div>
      </div>
    </PageShell>
  );

  return (
    <PageShell title="AfriGlobal Desk">
      <div className="container mx-auto max-w-2xl px-4 py-5 space-y-5">
        {templates.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-foreground">{tr("Envios habituais")}</p>
            <div className="flex gap-2 overflow-x-auto no-scrollbar">
              {templates.map((t) => <button key={t.id} onClick={() => { setF({ ...empty, ...t.data, contact_name: t.data.contact_name || f.contact_name }); toast.success(tr("Dados carregados — escolha a nova data")); }} className="flex-shrink-0 px-3 py-2 rounded-full bg-secondary/10 text-xs text-foreground border border-border"><Bookmark className="inline w-3 h-3 mr-1" />{t.name}</button>)}
            </div>
          </div>
        )}

        <div className="rounded-3xl border border-border bg-card p-3 space-y-3">
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {msgs.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : ''}`}>
                <p className={`max-w-[85%] break-words rounded-2xl px-3 py-2 text-sm ${m.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'}`}>{i === 0 ? tr(m.content) : m.content}</p>
              </div>
            ))}
            {busy && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
          </div>
          {assistantFailure && <div role="status" className="space-y-2 border-l-2 border-secondary pl-3"><p className="text-sm text-foreground">{tr(deskFailureNotice[assistantFailure])}</p><Button type="button" variant="outline" disabled={openingSupport} onClick={contactSupport} className="h-auto min-h-10 whitespace-normal"><MessageCircle className="h-4 w-4 shrink-0" />{tr("Conversar com a equipa")}</Button></div>}
          <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex gap-2 items-center">
            <Sparkles className="w-5 h-5 text-primary flex-shrink-0" />
            <input value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder={tr("Escreva o seu pedido…")} aria-label={tr("Pedido ao assistente do Desk")} disabled={busy || assistantPaused} className="min-w-0 flex-1 bg-transparent outline-none text-sm text-foreground" />
            <Button type="submit" size="icon" aria-label={tr("Enviar pedido ao assistente")} className="shrink-0 rounded-full h-9 w-9" disabled={busy || assistantPaused || text.trim().length < 2}><ArrowUp className="w-4 h-4" /></Button>
          </form>
        </div>

        <div className="rounded-3xl border border-border bg-card p-4 space-y-3">
          <p className="font-semibold text-foreground">{tr("Dados do envio")}</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Input className="sm:col-span-2" placeholder={tr("Mercadoria (ex. roupa)")} value={f.description} onChange={(e) => set('description', e.target.value)} />
            <select value={f.cargo_type} onChange={(e) => set('cargo_type', e.target.value)} className="sm:col-span-2 h-10 rounded-md border border-input bg-background px-3 text-sm">
              {cargoTypes.map((c) => <option key={c.id} value={c.id}>{cargoGuide.find(g => g.id === c.id)?.[lang].name ?? c.name}</option>)}
            </select>
            <Input placeholder={tr("Quantidade (15 caixas)")} value={f.quantity} onChange={(e) => set('quantity', e.target.value)} />
            <Input type="number" placeholder={tr("Peso total kg")} value={f.weight_kg} onChange={(e) => set('weight_kg', e.target.value)} />
            <Input placeholder={tr("Dimensões (opcional)")} value={f.dimensions} onChange={(e) => set('dimensions', e.target.value)} />
            <Input type="date" value={f.pickup_date} onChange={(e) => set('pickup_date', e.target.value)} />
            <Input placeholder={tr("Origem")} value={f.origin} onChange={(e) => set('origin', e.target.value)} />
            <Input placeholder={tr("Destino")} value={f.destination} onChange={(e) => set('destination', e.target.value)} />
            <Input className="sm:col-span-2" placeholder={tr("Morada de recolha")} value={f.pickup_address} onChange={(e) => set('pickup_address', e.target.value)} />
            <Input placeholder={tr("O seu nome")} value={f.contact_name} onChange={(e) => set('contact_name', e.target.value)} />
            <Input placeholder={tr("O seu telefone")} value={f.contact_phone} onChange={(e) => set('contact_phone', e.target.value)} />
            <Input placeholder={tr("Destinatário")} value={f.receiver_name} onChange={(e) => set('receiver_name', e.target.value)} />
            <Input placeholder={tr("Telefone destinatário")} value={f.receiver_phone} onChange={(e) => set('receiver_phone', e.target.value)} />
          </div>

          <div className="rounded-2xl bg-muted/60 p-3 space-y-2">
            <div className="flex justify-between items-end">
              <div><p className="text-xs text-muted-foreground">{tr("Estimativa (IVA incl.)")}</p>
                <p className="font-display text-2xl font-bold text-foreground">{price?.total ? `${price.total.toLocaleString('pt-MZ')} MZN` : '—'}</p></div>
              <span className={`text-xs px-2 py-1 rounded-full ${isDangerous(f.cargo_type) ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary'}`}>{isDangerous(f.cargo_type) ? 'Carga perigosa' : tr("Carga comum")}</span>
            </div>
            {f.destination && !route && <p className="text-xs text-muted-foreground">{tr("Sem tabela fixa para este destino — a equipa envia o preço.")}</p>}
            {w > 150 && <p className="text-xs text-muted-foreground">{tr("Acima de 150 kg o preço final é confirmado pela equipa.")}</p>}
            <p className="text-xs font-semibold text-foreground pt-1">{tr("Documentos necessários")}</p>
            <ul className="text-xs text-muted-foreground space-y-0.5">{docs.map((d) => <li key={d} className="flex gap-1"><AlertTriangle className="w-3 h-3 mt-0.5 text-accent flex-shrink-0" />{tr(d)}</li>)}</ul>
          </div>

          <Button className="w-full h-auto min-h-11 whitespace-normal" disabled={!ready || busy} onClick={confirm}>{user ? tr("Confirmar recolha") : tr("Entrar para confirmar recolha")}</Button>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Button variant="outline" className="h-auto min-h-10 whitespace-normal" onClick={saveTemplate} disabled={!f.destination}><Bookmark className="w-4 h-4 mr-1" />{tr("Guardar habitual")}</Button>
            <Button variant="whatsapp" onClick={() => window.open(whatsappLink(waMsg), '_blank')}><MessageCircle className="w-4 h-4 mr-1" />WhatsApp</Button>
          </div>
        </div>
      </div>
    </PageShell>
  );
};
export default DeskPage;
