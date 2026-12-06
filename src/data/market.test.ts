import { describe, it, expect } from 'vitest';
import { marketSubtotal, marketWeightKg } from './market';

describe('market', () => {
  it('subtotal is price times quantity', () => { expect(marketSubtotal(150, 20)).toBe(3000); });
  it('subtotal is 0 for invalid input', () => { expect(marketSubtotal(150, 0)).toBe(0); });
  it('tonnes convert to kg', () => { expect(marketWeightKg('tonelada', 2)).toBe(2000); });
  it('sacks use weight per unit', () => { expect(marketWeightKg('saco', 4, 50)).toBe(200); });
  it('unknown weight is null', () => { expect(marketWeightKg('caixa', 3)).toBeNull(); });
});
