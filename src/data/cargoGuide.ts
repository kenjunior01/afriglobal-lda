import { Package as PkgI, AlertTriangle as AlI, Gem, Bird, Shield as ShI, Zap } from 'lucide-react';
export const cargoIcons = { carga_geral: PkgI, carga_perigosa: AlI, carga_especial: Gem, animais_vivo: Bird, emplasticacao: ShI, expresso: Zap } as const;
import type { CargoType } from '@/data/pricingData';

export type GuideItem = {
  id: CargoType;
  emoji: string;
  pt: { name: string; what: string; examples: string[]; tips: string[] };
  en: { name: string; what: string; examples: string[]; tips: string[] };
};

export const cargoGuide: GuideItem[] = [
  {
    id: 'carga_geral', emoji: '📦',
    pt: { name: 'Carga geral', what: 'Mercadorias comuns, sem risco especial.', examples: ['Roupa e calçado', 'Mercearia seca', 'Peças e ferramentas', 'Electrodomésticos'], tips: ['Embale bem e feche com fita', 'Escreva nome e telefone do destinatário'] },
    en: { name: 'General cargo', what: 'Everyday goods with no special risk.', examples: ['Clothes and shoes', 'Dry groceries', 'Parts and tools', 'Appliances'], tips: ['Pack well and seal with tape', 'Write receiver name and phone'] },
  },
  {
    id: 'carga_perigosa', emoji: '⚠️',
    pt: { name: 'Carga perigosa', what: 'Produtos que podem inflamar, explodir, intoxicar ou corroer.', examples: ['Combustíveis e gás', 'Tintas e solventes', 'Pesticidas e químicos', 'Baterias de lítio'], tips: ['Traga a ficha de segurança (FDS)', 'Embalagem e rótulo certificados', 'Fale connosco antes de enviar'] },
    en: { name: 'Dangerous goods', what: 'Products that may ignite, explode, poison or corrode.', examples: ['Fuel and gas', 'Paints and solvents', 'Pesticides and chemicals', 'Lithium batteries'], tips: ['Bring the safety data sheet (SDS)', 'Certified packaging and labels', 'Talk to us before shipping'] },
  },
  {
    id: 'carga_especial', emoji: '💎',
    pt: { name: 'Carga especial', what: 'Itens de alto valor, frágeis ou de tamanho fora do normal.', examples: ['Equipamento electrónico', 'Vidro e espelhos', 'Máquinas', 'Mobília grande'], tips: ['Declare o valor', 'Indique medidas e peso'] },
    en: { name: 'Special cargo', what: 'High-value, fragile or oversized items.', examples: ['Electronics', 'Glass and mirrors', 'Machinery', 'Large furniture'], tips: ['Declare the value', 'Give size and weight'] },
  },
  {
    id: 'animais_vivo', emoji: '🐔',
    pt: { name: 'Animais vivos', what: 'Transporte de animais com cuidado e ventilação.', examples: ['Aves', 'Cabritos', 'Pintos de aviário'], tips: ['Gaiola ventilada', 'Água e comida para a viagem', 'Guia veterinária quando exigida'] },
    en: { name: 'Live animals', what: 'Animal transport with care and ventilation.', examples: ['Poultry', 'Goats', 'Chicks'], tips: ['Ventilated cage', 'Water and food for the trip', 'Vet permit when required'] },
  },
  {
    id: 'emplasticacao', emoji: '🛡️',
    pt: { name: 'Emplasticação', what: 'Embrulhamos a sua carga em plástico para proteger da chuva e poeira.', examples: ['Malas', 'Caixas de cartão', 'Sacos'], tips: ['Ideal para viagens longas'] },
    en: { name: 'Wrapping', what: 'We wrap your cargo in plastic against rain and dust.', examples: ['Suitcases', 'Cardboard boxes', 'Bags'], tips: ['Ideal for long trips'] },
  },
  {
    id: 'expresso', emoji: '⚡',
    pt: { name: 'Expresso', what: 'Prioridade máxima: segue na primeira saída disponível.', examples: ['Documentos urgentes', 'Peças para máquina parada', 'Medicamentos'], tips: ['Entregue cedo para apanhar a saída do dia'] },
    en: { name: 'Express', what: 'Top priority: leaves on the first available departure.', examples: ['Urgent documents', 'Parts for a stopped machine', 'Medicines'], tips: ['Drop off early to catch the day departure'] },
  },
];
