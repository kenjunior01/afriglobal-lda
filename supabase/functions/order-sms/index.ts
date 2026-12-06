import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';

const LABEL: Record<string, string> = {
  at_hub: 'chegou ao armazém Afri Global e foi inspecionada',
  out_for_delivery: 'saiu para entrega',
  delivered: 'foi entregue',
};
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const url = Deno.env.get('SUPABASE_URL')!;
    const auth = req.headers.get('Authorization') ?? '';
    const userClient = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) return json({ error: 'unauthorized' }, 401);
    const { data: isAdmin } = await userClient.rpc('has_role', { _user_id: user.id, _role: 'admin' });
    if (isAdmin !== true) return json({ error: 'forbidden' }, 403);

    const body = await req.json().catch(() => ({}));
    const orderId = typeof body.order_id === 'string' && /^[0-9a-f-]{36}$/i.test(body.order_id) ? body.order_id : null;
    if (!orderId) return json({ error: 'order_id inválido' }, 400);

    const { data: o } = await userClient.from('shopper_orders').select('item_description,customer_phone,status,inspection_weight_kg').eq('id', orderId).maybeSingle();
    if (!o) return json({ error: 'not found' }, 404);
    const label = LABEL[o.status];
    if (!label) return json({ sent: false, reason: 'status sem SMS' });

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    const TWILIO_API_KEY = Deno.env.get('TWILIO_API_KEY');
    const FROM = Deno.env.get('TWILIO_FROM_NUMBER');
    if (!LOVABLE_API_KEY || !TWILIO_API_KEY || !FROM) return json({ sent: false, reason: 'SMS não configurado' });

    let to = String(o.customer_phone).replace(/[^\d+]/g, '');
    if (!to.startsWith('+')) to = to.startsWith('258') ? `+${to}` : `+258${to.replace(/^0+/, '')}`;
    const weight = o.status === 'at_hub' && o.inspection_weight_kg ? ` Peso: ${o.inspection_weight_kg} kg.` : '';
    const text = `Afri Global: a sua compra "${String(o.item_description).slice(0, 40)}" ${label}.${weight} Veja fotos e detalhes em afriglobalconnect.app/conta`;

    const r = await fetch('https://connector-gateway.lovable.dev/twilio/Messages.json', {
      method: 'POST',
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, 'X-Connection-Api-Key': TWILIO_API_KEY, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ To: to, From: FROM, Body: text }),
    });
    const t = await r.text();
    if (!r.ok) { console.error(`Twilio [${r.status}]: ${t}`); return json({ sent: false, status: r.status, details: t }); }
    return json({ sent: true });
  } catch (e) {
    console.error(e);
    return json({ error: String(e) }, 500);
  }
});
