import { describe, it, expect } from 'vitest';
import { currentSlot, validSourceIndices } from '../../supabase/functions/blog-autopublish/policy';

describe('blog publication rules', () => {
  it('uses the morning slot at 07:00 Maputo', () => {
    expect(currentSlot(new Date('2026-11-19T05:00:00Z'))).toBe('2026-11-19-07');
  });
  it('uses the afternoon slot at 17:00 Maputo', () => {
    expect(currentSlot(new Date('2026-11-19T15:00:00Z'))).toBe('2026-11-19-17');
  });
  it('keeps the previous evening before the morning slot', () => {
    expect(currentSlot(new Date('2026-11-19T04:59:00Z'))).toBe('2026-11-18-17');
  });
  it('accepts only actual supplied sources', () => {
    expect(validSourceIndices([0, 0, 2, -1, 1.5, '1', 8], 3)).toEqual([0, 2]);
    expect(validSourceIndices([], 3)).toEqual([]);
  });
});