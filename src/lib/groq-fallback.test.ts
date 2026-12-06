import { describe, expect, it } from 'vitest';
import { canUseGroq } from '../../supabase/functions/_shared/groq-policy';

describe('Owner-authorized Groq credit fallback', () => {
  it('allows the configured alternative when credits run out', () => {
    expect(canUseGroq(402, true)).toBe(true);
    expect(canUseGroq(402, false)).toBe(false);
  });
  it('does not bypass access denials', () => {
    expect(canUseGroq(403, true)).toBe(false);
  });
  it('does not replay rate limits or ambiguous failures', () => {
    expect(canUseGroq(429, true)).toBe(false);
    expect(canUseGroq(500, true)).toBe(false);
    expect(canUseGroq(undefined, true)).toBe(false);
  });
});