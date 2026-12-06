import { routes, type CargoType, type Route } from './pricingData';

export const isDangerous = (c: CargoType) => c === 'carga_perigosa';

/** Documents the customer must prepare, by cargo type. */
export function requiredDocuments(c: CargoType, isBusiness = false): string[] {
  const base = ['BI ou passaporte do remetente', 'Lista do conteúdo (o que vai em cada volume)'];
  if (isBusiness) base.push('Fatura comercial ou guia de remessa');
  if (c === 'carga_perigosa') base.push('Ficha de segurança FDS/MSDS', 'Número ONU da mercadoria', 'Rotulagem e embalagem homologada');
  if (c === 'animais_vivo') base.push('Certificado sanitário veterinário', 'Guia de trânsito de animais');
  if (c === 'carga_especial') base.push('Declaração de valor (para seguro)');
  return base;
}

export function routeForCity(city: string): Route | null {
  const c = city.trim().toLowerCase();
  if (!c) return null;
  const r = routes.find((x) => x.destinations.some((d) => d.toLowerCase() === c) || x.name.toLowerCase().includes(c));
  return r?.id ?? null;
}

export const trackingCodeRe = /^AG-[0-9A-F]{6}$/;
