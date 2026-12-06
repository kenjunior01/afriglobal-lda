import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const SYSTEM = `És o assistente de envios da Afri Global (Moçambique). A partir da frase do cliente, extrai o envio.
Rotas: tete_quelimane (Tete, Quelimane), nampula_nacala_lichinga_pemba (Nampula, Nacala, Lichinga, Pemba), beira_chimoio (Beira, Chimoio). Origem é sempre Maputo.
Tipos: carga_geral, animais_vivo, carga_perigosa (combustível, gás, tintas, solventes, químicos, pesticidas, baterias de lítio, aerossóis, ácidos), carga_especial (frágil, alto valor, grande), emplasticacao, expresso (urgente).
Se for apenas documentos/envelope, is_document=true. Se a cidade não estiver nas rotas, route=null. Se o peso não for dito, estima e marca weight_estimated=true.
summary: 1 frase curta no idioma do cliente. warnings: até 3 cuidados curtos (ex. ficha de segurança para carga perigosa).`;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  try {
    const { text, lang } = await req.json();
    if (typeof text !== 'string' || text.trim().length < 3 || text.length > 500) {
      return Response.json({ error: 'invalid input' }, { status: 400, headers: corsHeaders });
    }
    const key = Deno.env.get('LOVABLE_API_KEY');
    if (!key) throw new Error('LOVABLE_API_KEY is not configured');

    const r = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'google/gemini-3-flash-preview',
        messages: [{ role: 'system', content: SYSTEM + `\nIdioma: ${lang === 'en' ? 'English' : 'Português'}` }, { role: 'user', content: text }],
        tools: [{ type: 'function', function: { name: 'shipment', parameters: {
          type: 'object',
          properties: {
            route: { type: ['string', 'null'], enum: ['tete_quelimane', 'nampula_nacala_lichinga_pemba', 'beira_chimoio', null] },
            destination: { type: 'string' },
            cargo_type: { type: 'string', enum: ['carga_geral', 'animais_vivo', 'carga_perigosa', 'carga_especial', 'emplasticacao', 'expresso'] },
            weight: { type: 'number' }, weight_estimated: { type: 'boolean' }, is_document: { type: 'boolean' },
            summary: { type: 'string' }, warnings: { type: 'array', items: { type: 'string' } },
          },
          required: ['route', 'destination', 'cargo_type', 'weight', 'weight_estimated', 'is_document', 'summary', 'warnings'],
        } } }],
        tool_choice: { type: 'function', function: { name: 'shipment' } },
      }),
    });
    if (!r.ok) {
      const body = await r.text();
      console.error(`AI failed [${r.status}]: ${body}`);
      return Response.json({ error: r.status === 429 ? 'rate_limited' : r.status === 402 ? 'no_credits' : 'ai_error' }, { status: r.status, headers: corsHeaders });
    }
    const data = await r.json();
    const args = data.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
    return Response.json(JSON.parse(args), { headers: corsHeaders });
  } catch (e) {
    console.error(e);
    return Response.json({ error: String(e) }, { status: 500, headers: corsHeaders });
  }
});
