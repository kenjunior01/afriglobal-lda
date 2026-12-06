export type TrackingKind = 'shipment' | 'shopper' | 'market';
export const trackingFlows: Record<TrackingKind, string[]> = {
  shipment: ['pending', 'collected', 'in_transit', 'arrived_hub', 'out_for_delivery', 'delivered'],
  shopper: ['requested', 'accepted', 'purchased', 'handed_to_hub', 'at_hub', 'out_for_delivery', 'delivered'],
  market: ['requested', 'accepted', 'handed_to_afriglobal', 'in_transit', 'delivered'],
};
const labels: Record<string, [string, string]> = {
  pending: ['Pendente', 'Pending'], collected: ['Recolhido', 'Collected'], in_transit: ['Em trânsito', 'In transit'], arrived_hub: ['No armazém', 'At warehouse'], out_for_delivery: ['Em entrega', 'Out for delivery'], delivered: ['Entregue', 'Delivered'], returned: ['Devolvido', 'Returned'],
  requested: ['Pedido enviado', 'Requested'], accepted: ['Aceite', 'Accepted'], purchased: ['Comprado', 'Purchased'], handed_to_hub: ['Entregue à Afri Global', 'Handed to AfriGlobal'], at_hub: ['Inspeção no armazém', 'Warehouse inspection'], handed_to_afriglobal: ['Entregue à Afri Global', 'Handed to AfriGlobal'], declined: ['Recusado', 'Declined'], rejected: ['Recusado', 'Rejected'], cancelled: ['Cancelado', 'Cancelled'], refunded: ['Reembolsado', 'Refunded'], disputed: ['Em disputa', 'Disputed'],
};
export const trackingLabel = (status: string, english = false) => labels[status]?.[english ? 1 : 0] || status;
export function journeyPosition(kind: TrackingKind, status: string) {
  const flow = trackingFlows[kind];
  const index = flow.indexOf(status);
  return { index, progress: index < 0 ? 0 : index / (flow.length - 1) * 100, exceptional: index < 0 };
}