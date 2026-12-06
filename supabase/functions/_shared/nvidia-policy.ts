export const NVIDIA_MODEL = 'nvidia/nemotron-3-ultra-550b-a55b';

export function nvidiaPayload(payload: Record<string, unknown>) {
  return {
    ...payload, model: NVIDIA_MODEL, temperature: 1, top_p: 0.95, max_tokens: 16384,
    chat_template_kwargs: { enable_thinking: true, force_nonempty_content: true },
  };
}