import { describe, expect, it } from 'vitest';
import { nvidiaPayload } from '../../supabase/functions/_shared/nvidia-policy';

describe('NVIDIA primary model', () => {
  it('uses the requested Nemotron model and generation parameters', () => {
    const result = nvidiaPayload({ model: 'other', messages: [{ role: 'user', content: 'Hello' }] });
    expect(result.model).toBe('nvidia/nemotron-3-ultra-550b-a55b');
    expect(result.max_tokens).toBe(16384);
    expect(result.temperature).toBe(1);
    expect(result.top_p).toBe(0.95);
    expect(result.chat_template_kwargs).toEqual({ enable_thinking: true, force_nonempty_content: true });
  });
});