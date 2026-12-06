import { describe, it, expect } from 'vitest';
import { totalCost } from './shopperCost';

describe('totalCost', () => {
  it('applies 16% VAT on product plus customs', () => {
    const c = totalCost({ product: 10000, kg: 2, feePerKg: 500, customsRate: 0.2, insurance: false });
    expect(c.customs).toBe(2000);
    expect(c.vat).toBe(1920);
    expect(c.freight).toBe(1000);
    expect(c.total).toBe(14920);
  });
  it('adds optional insurance at 2% of product', () => {
    expect(totalCost({ product: 10000, kg: 0, feePerKg: 0, customsRate: 0, insurance: true }).insurance).toBe(200);
  });
});
