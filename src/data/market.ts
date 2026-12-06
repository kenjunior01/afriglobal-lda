export const marketCategories = [
  'Agrícolas e alimentos', 'Mariscos e peixe', 'Artesanato', 'Tecidos e capulanas',
  'Madeira e carvão', 'Materiais e recursos', 'Animais e pecuária', 'Outros',
];

export const sellerKindLabel: Record<string, string> = {
  individual: 'Pequeno negócio',
  producer: 'Produtor',
  cooperative: 'Cooperativa',
  business: 'Empresa',
};

export const marketUnits = ['kg', 'saco', 'caixa', 'unidade', 'litro', 'tonelada', 'molho'];

export const marketOrderStatus: Record<string, string> = {
  requested: 'Pedido enviado',
  accepted: 'Aceite pelo vendedor',
  rejected: 'Recusado',
  handed_to_afriglobal: 'Entregue à Afri Global',
  in_transit: 'Em viagem',
  delivered: 'Entregue',
  cancelled: 'Cancelado',
};

/** Product subtotal (price × quantity), rounded to whole meticais. Freight is quoted separately by Afri Global. */
export function marketSubtotal(priceMzn: number, quantity: number): number {
  if (!(priceMzn > 0) || !(quantity > 0)) return 0;
  return Math.round(priceMzn * quantity);
}

/** Estimated cargo weight in kg for freight, or null when unknown. */
export function marketWeightKg(unit: string, quantity: number, weightPerUnit?: number | null): number | null {
  if (unit === 'kg') return quantity;
  if (unit === 'tonelada') return quantity * 1000;
  return weightPerUnit ? quantity * weightPerUnit : null;
}
