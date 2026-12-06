// Tabela de preços baseada na imagem Excel fornecida
// Rotas: Tete/Quelimane, Nampula/Nacala/Lichinga/Pemba, Beira/Chimoio

export type CargoType = 
  | 'carga_geral'
  | 'animais_vivo'
  | 'carga_perigosa'
  | 'carga_especial'
  | 'emplasticacao'
  | 'expresso';

export type Route = 
  | 'tete_quelimane'
  | 'nampula_nacala_lichinga_pemba'
  | 'beira_chimoio';

export interface WeightRange {
  min: number;
  max: number;
  label: string;
  basePrice: number;
  pricePerKg: number;
  taxRate: number;
}

export interface RouteData {
  id: Route;
  name: string;
  destinations: string[];
  documentEnvelopePrice: number;
  weightRanges: WeightRange[];
}

export interface CargoTypeInfo {
  id: CargoType;
  name: string;
  description: string;
  icon: string;
  multiplier: number;
}

export const cargoTypes: CargoTypeInfo[] = [
  {
    id: 'carga_geral',
    name: 'Carga Geral',
    description: 'Mercadorias e produtos gerais',
    icon: 'Package',
    multiplier: 1.0,
  },
  {
    id: 'animais_vivo',
    name: 'Animais Vivos',
    description: 'Transporte seguro de animais',
    icon: 'Bird',
    multiplier: 1.5,
  },
  {
    id: 'carga_perigosa',
    name: 'Carga Perigosa',
    description: 'Materiais perigosos com cuidado especial',
    icon: 'AlertTriangle',
    multiplier: 1.8,
  },
  {
    id: 'carga_especial',
    name: 'Carga Especial',
    description: 'Itens de valor ou dimensões especiais',
    icon: 'Crown',
    multiplier: 1.6,
  },
  {
    id: 'emplasticacao',
    name: 'Emplasticação',
    description: 'Embalagem protectora adicional',
    icon: 'Shield',
    multiplier: 1.2,
  },
  {
    id: 'expresso',
    name: 'Expresso',
    description: 'Entrega rápida prioritária',
    icon: 'Zap',
    multiplier: 2.0,
  },
];

export const routes: RouteData[] = [
  {
    id: 'tete_quelimane',
    name: 'Tete / Quelimane',
    destinations: ['Tete', 'Quelimane'],
    documentEnvelopePrice: 450,
    weightRanges: [
      { min: 1, max: 15, label: '1-15kg', basePrice: 900, pricePerKg: 60.5, taxRate: 0.16 },
      { min: 16, max: 25, label: '16-25kg', basePrice: 900, pricePerKg: 85, taxRate: 0.16 },
      { min: 26, max: 35, label: '26-35kg', basePrice: 900, pricePerKg: 90, taxRate: 0.16 },
      { min: 36, max: 150, label: '36-150kg', basePrice: 900, pricePerKg: 95, taxRate: 0.16 },
    ],
  },
  {
    id: 'nampula_nacala_lichinga_pemba',
    name: 'Nampula / Nacala / Lichinga / Pemba',
    destinations: ['Nampula', 'Nacala', 'Lichinga', 'Pemba'],
    documentEnvelopePrice: 450,
    weightRanges: [
      { min: 1, max: 9, label: '1-9kg', basePrice: 900, pricePerKg: 70, taxRate: 0.16 },
      { min: 10, max: 25, label: '10-25kg', basePrice: 900, pricePerKg: 95, taxRate: 0.16 },
      { min: 26, max: 39, label: '26-39kg', basePrice: 900, pricePerKg: 105, taxRate: 0.16 },
      { min: 40, max: 150, label: '40-150kg', basePrice: 900, pricePerKg: 110, taxRate: 0.16 },
    ],
  },
  {
    id: 'beira_chimoio',
    name: 'Beira / Chimoio',
    destinations: ['Beira', 'Chimoio'],
    documentEnvelopePrice: 450,
    weightRanges: [
      { min: 1, max: 21, label: '1-21kg', basePrice: 900, pricePerKg: 65, taxRate: 0.16 },
      { min: 22, max: 35, label: '22-35kg', basePrice: 900, pricePerKg: 68, taxRate: 0.16 },
      { min: 36, max: 55, label: '36-55kg', basePrice: 900, pricePerKg: 70, taxRate: 0.16 },
      { min: 56, max: 86, label: '56-86kg', basePrice: 900, pricePerKg: 75, taxRate: 0.16 },
      { min: 87, max: 150, label: '87-150kg', basePrice: 900, pricePerKg: 78, taxRate: 0.16 },
    ],
  },
];

export const additionalServices = [
  { id: 'distribuicao', name: 'Distribuição', price: 200 },
  { id: 'peso_taxavel', name: 'Peso Taxável', pricePerKg: 15 },
];

export function calculatePrice(
  route: Route,
  cargoType: CargoType,
  weight: number,
  isDocumentEnvelope: boolean = false
): { subtotal: number; tax: number; total: number; breakdown: string } {
  const routeData = routes.find(r => r.id === route);
  const cargoInfo = cargoTypes.find(c => c.id === cargoType);

  if (!routeData || !cargoInfo) {
    return { subtotal: 0, tax: 0, total: 0, breakdown: 'Erro no cálculo' };
  }

  if (isDocumentEnvelope) {
    const subtotal = routeData.documentEnvelopePrice;
    const tax = subtotal * 0.16;
    return {
      subtotal,
      tax,
      total: subtotal + tax,
      breakdown: `Envelope de documentos: ${subtotal} MZN`,
    };
  }

  const weightRange = routeData.weightRanges.find(
    wr => weight >= wr.min && weight <= wr.max
  );

  if (!weightRange) {
    return { subtotal: 0, tax: 0, total: 0, breakdown: 'Peso fora do intervalo permitido' };
  }

  const baseCalculation = weight * weightRange.pricePerKg + weightRange.basePrice;
  const subtotal = baseCalculation * cargoInfo.multiplier;
  const tax = subtotal * weightRange.taxRate;

  return {
    subtotal: Math.round(subtotal),
    tax: Math.round(tax),
    total: Math.round(subtotal + tax),
    breakdown: `${weight}kg × ${weightRange.pricePerKg} MZN/kg + ${weightRange.basePrice} MZN (base) × ${cargoInfo.multiplier} (${cargoInfo.name})`,
  };
}
