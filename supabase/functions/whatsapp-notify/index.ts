import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';

const GATEWAY_URL = 'https://connector-gateway.lovable.dev/whatsapp';
const LABELS: Record<string, string> = {
  pending: 'Pendente', collected: 'Recolhido', in_transit: 'Em trânsito', arrived_hub: 'No armazém',
  out_for_delivery: 'Saiu para entrega', delivered: 'Entregue', returned: 'Devolvido',
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const auth = req.headers.get('Authorization');
    if (!auth) return json({ error: 'unauthorized' }, 401);
    const supa = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: auth } },
    });
    const { data: { user } } = await supa.auth.getUser();
    if (!user) return json({ error: 'unauthorized' }, 401);
    const { data: isAdmin } = await supa.rpc('has_role', { _user_id: user.id, _role: 'admin' });
    if (isAdmin !== true) return json({ error: 'forbidden' }, 403);

    const { shipment_id, pickup_id, kind, note } = await req.json();
    const ALERTS: Record<string, string> = {
      delay: 'Atraso no envio', route_change: 'Alteração de rota',
      docs_missing: 'Documentação em falta', confirmed: 'Recolha confirmada',
    };
    let phone = '';
    let text = '';
    let template: { name: string; params: string[] } | null = null;
    if (typeof pickup_id === 'string') {
      if (pickup_id.length > 64 || !(kind in ALERTS) || (note != null && typeof note !== 'string')) return json({ error: 'invalid input' }, 400);
      const { data: p } = await supa.from('pickup_requests')
        .select('tracking_code,contact_name,contact_phone,origin,destination').eq('id', pickup_id).maybeSingle();
      if (!p) return json({ error: 'not found' }, 404);
      phone = p.contact_phone;
      const msg = String(note || '').slice(0, 500);
      const TPL: Record<string, string> = {
        delay: 'ag_envio_atraso', route_change: 'ag_envio_mudanca_rota',
        docs_missing: 'ag_envio_documentos_falta', confirmed: 'ag_recolha_confirmada',
      };
      const clean = (v: string) => v.replace(/[\n\t]+/g, ' ').replace(/ {4,}/g, '   ').trim() || '-';
      template = { name: TPL[kind], params: [
        clean(p.contact_name || 'Cliente'), clean(p.tracking_code), clean(`${p.origin} → ${p.destination}`),
        clean(msg || 'Detalhes disponíveis na página de rastreio'),
      ] };
      text = `Olá ${p.contact_name || ''}! Afri Global — ${ALERTS[kind]} no envio ${p.tracking_code} (${p.origin} → ${p.destination}).${msg ? `\n\n${msg}` : ''}${kind === 'docs_missing' ? '\n\nPor favor envie os documentos em falta respondendo a esta mensagem.' : ''}\n\nAcompanhe em https://afriglobalconnect.app/rastrear?code=${encodeURIComponent(p.tracking_code)}`;
    } else {
      if (typeof shipment_id !== 'string' || shipment_id.length > 64) return json({ error: 'invalid input' }, 400);
      const { data: s } = await supa.from('shipments')
        .select('tracking_code,status,destination,receiver_name,receiver_phone').eq('id', shipment_id).maybeSingle();
      if (!s) return json({ error: 'not found' }, 404);
      phone = s.receiver_phone;
      text = `Olá ${s.receiver_name || ''}! Afri Global: o seu envio ${s.tracking_code} para ${s.destination} está agora "${LABELS[s.status] || s.status}". Acompanhe em https://afriglobalconnect.app/rastrear?code=${encodeURIComponent(s.tracking_code)}`;
    }

    let to = String(phone || '').replace(/\D/g, '');
    if (to.length === 9) to = '258' + to;
    if (to.length < 9 || to.length > 15) return json({ error: 'invalid phone' }, 400);

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    const WHATSAPP_API_KEY = Deno.env.get('WHATSAPP_API_KEY');
    if (!LOVABLE_API_KEY || !WHATSAPP_API_KEY) throw new Error('WhatsApp not configured');

    const send = (payload: unknown) => fetch(`${GATEWAY_URL}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, 'X-Connection-Api-Key': WHATSAPP_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    // Approved templates reach customers outside the 24h window; fall back to free text if not yet approved.
    if (template) {
      const t = await send({ messaging_product: 'whatsapp', to, type: 'template', template: {
        name: template.name, language: { code: 'pt_PT' },
        components: [{ type: 'body', parameters: template.params.map((text) => ({ type: 'text', text })) }],
      } });
      if (t.ok) return json({ ok: true, via: 'template' });
      console.warn(`Template send failed [${t.status}]: ${await t.text()}`);
    }
    const r = await send({ messaging_product: 'whatsapp', to, type: 'text', text: { body: text } });
    const body = await r.text();
    if (!r.ok) {
      console.error(`WhatsApp send failed [${r.status}]: ${body}`);
      return json({ error: 'send_failed', status: r.status, details: body }, r.status);
    }
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return json({ error: String(e) }, 500);
  }
});
