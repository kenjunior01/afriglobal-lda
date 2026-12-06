import { describe, expect, it } from 'vitest';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { deskFailure } from './desk-assistant';
describe('Desk service failure classification', () => {
  it('recognizes exhausted credits from a successful legacy envelope', async () => {
    expect(await deskFailure({ error: 'no_credits' }, null)).toBe('credits');
  });
  it('recognizes payment failures and distinguishes access denial', async () => {
    expect(await deskFailure(null, new FunctionsHttpError(new Response('{}', { status: 402 })))).toBe('credits');
    expect(await deskFailure(null, new FunctionsHttpError(new Response('{}', { status: 403 })))).toBe('access');
  });
  it('distinguishes rate limits from connectivity failures', async () => {
    expect(await deskFailure(null, new FunctionsHttpError(new Response('{}', { status: 429 })))).toBe('rate');
    expect(await deskFailure(null, new Error('network'))).toBe('unavailable');
  });
});