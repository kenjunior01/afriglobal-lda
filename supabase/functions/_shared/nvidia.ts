import { createOpenAI } from 'npm:@ai-sdk/openai@3';
import { nvidiaPayload, NVIDIA_MODEL } from './nvidia-policy.ts';
import { canUseGroq, groqConfigured, groqFetch } from './groq-fallback.ts';

export { NVIDIA_MODEL };
export function nvidiaConfigured() {
  return Boolean(Deno.env.get('UDC_NVIDIA_NIM_API_KEY') && Deno.env.get('LOVABLE_API_KEY'));
}

export function nvidiaProvider(signal: AbortSignal, onFailure?: (status: number, reason: string) => Promise<void>) {
  const key = Deno.env.get('LOVABLE_API_KEY');
  const connection = Deno.env.get('UDC_NVIDIA_NIM_API_KEY');
  if (!key || !connection) throw new Error('NVIDIA not configured');
  return createOpenAI({
    baseURL: 'https://connector-gateway.lovable.dev/udc_nvidia_nim/v1',
    apiKey: key, headers: { 'X-Connection-Api-Key': connection },
    fetch: async (url, options) => {
      const original = JSON.parse(String(options?.body || '{}'));
      const payload = nvidiaPayload(original);
      console.info('AI primary provider: NVIDIA', NVIDIA_MODEL);
      let response = await fetch(url, { ...options, signal, body: JSON.stringify(payload) });
      // Only a definite pre-stream credit rejection can switch providers.
      if (canUseGroq(response.status, groqConfigured())) {
        await response.body?.cancel();
        response = await groqFetch('chat/completions', { ...original, model: 'openai/gpt-oss-120b' }, signal);
      }
      if (!response.ok) {
        const details = await response.clone().text();
        console.error('AI provider failure', response.status, details);
        const reason = response.status === 429 ? 'A IA atingiu o limite de utilização. Tente mais tarde.' : response.status === 403 ? 'O acesso à IA foi recusado pelo fornecedor.' : response.status === 402 ? 'O fornecedor de IA necessita de créditos.' : 'Não foi possível concluir a resposta da IA.';
        await onFailure?.(response.status, reason);
      }
      return response;
    },
  });
}