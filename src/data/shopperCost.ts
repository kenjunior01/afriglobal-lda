// Estimativa de custo total de uma compra internacional via personal shopper.
// Taxas alfandegárias são estimativas — o valor final é fixado pela Autoridade Tributária.
export const VAT_RATE = 0.16;
export const INSURANCE_RATE = 0.02;
export const customsRates = [
  { id: 'isento', label: 'Isento / pessoal', rate: 0 },
  { id: 'baixa', label: 'Taxa baixa (5%)', rate: 0.05 },
  { id: 'media', label: 'Taxa média (7,5%)', rate: 0.075 },
  { id: 'alta', label: 'Taxa alta (20%)', rate: 0.2 },
] as const;

export interface CostInput { product: number; kg: number; feePerKg: number; customsRate: number; insurance: boolean }

const r = (n: number) => Math.round(n);

export function totalCost({ product, kg, feePerKg, customsRate, insurance }: CostInput) {
  const p = Math.max(0, product || 0);
  const freight = Math.max(0, kg || 0) * Math.max(0, feePerKg || 0);
  const customs = p * customsRate;
  const vat = (p + customs) * VAT_RATE;
  const ins = insurance ? p * INSURANCE_RATE : 0;
  return { product: r(p), freight: r(freight), customs: r(customs), vat: r(vat), insurance: r(ins), total: r(p + freight + customs + vat + ins) };
}
