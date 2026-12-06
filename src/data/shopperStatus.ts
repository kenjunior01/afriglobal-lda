export const orderFlow = ['requested', 'accepted', 'purchased', 'handed_to_hub', 'at_hub', 'out_for_delivery', 'delivered'] as const;

export const orderStatusLabel: Record<string, string> = {
  requested: 'Pedido enviado',
  accepted: 'Aceite pelo shopper',
  purchased: 'Comprado',
  handed_to_hub: 'Entregue à Afri Global',
  at_hub: 'Inspecionado no armazém',
  out_for_delivery: 'Em entrega',
  delivered: 'Entregue',
  declined: 'Recusado',
  cancelled: 'Cancelado',
};

export const orderProgress = (s: string) => {
  const i = orderFlow.indexOf(s as (typeof orderFlow)[number]);
  return i < 0 ? 0 : ((i + 1) / orderFlow.length) * 100;
};

export const daysLeft = (date: string) => Math.ceil((new Date(date + 'T23:59:59').getTime() - Date.now()) / 864e5);
