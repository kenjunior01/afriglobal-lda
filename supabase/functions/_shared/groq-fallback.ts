export { canUseGroq } from './groq-policy.ts';

export function groqConfigured() {
  return Boolean(Deno.env.get('UDC_GROQ_API_KEY') && Deno.env.get('LOVABLE_API_KEY'));
}

export async function groqFetch(path: string, payload: Record<string, unknown>, signal?: AbortSignal) {
  const key = Deno.env.get('LOVABLE_API_KEY');
  const connection = Deno.env.get('UDC_GROQ_API_KEY');
  if (!key || !connection) throw new Error('Alternative not configured');
  console.info('Using configured Groq credit alternative');
  return fetch(`https://connector-gateway.lovable.dev/udc_groq/openai/v1/${path}`, {
    method: 'POST', signal,
    headers: { Authorization: `Bearer ${key}`, 'X-Connection-Api-Key': connection, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}