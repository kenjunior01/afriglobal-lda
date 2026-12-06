export type RegistrationPurpose = 'customer' | 'shopper' | 'seller';

export const registrationOptions = {
  customer: {
    label: 'Cliente',
    summary: 'Para quem quer enviar cargas ou comprar produtos.',
    benefits: ['Pedir recolhas e estimativas de transporte', 'Acompanhar envios e pedidos de compras', 'Comprar a vendedores e shoppers verificados'],
    requirements: 'Nome, email e palavra-passe, ou uma conta Google, Apple ou Microsoft. Sem selfie nem documento nesta etapa.',
    next: 'Depois de entrar, completa os dados necessários ao seu primeiro pedido.',
  },
  shopper: {
    label: 'Personal shopper',
    summary: 'Para quem compra por encomenda em Moçambique ou no estrangeiro.',
    benefits: ['Criar um perfil e indicar especialidades', 'Publicar viagens, capacidade e taxas após aprovação', 'Receber pedidos e avaliações de clientes'],
    requirements: 'Nome público, telefone, cidade, NUIT, número e foto do BI ou passaporte e selfie. Para serviços locais, indique província e distrito.',
    next: 'Criar a conta → enviar documentos → aguardar a aprovação da AfriGlobal. A confirmação por GPS fica disponível no painel.',
  },
  seller: {
    label: 'Vendedor',
    summary: 'Para produtores, negócios, empresas e cooperativas que vendem entre províncias.',
    benefits: ['Publicar produtos com fotos, preço e stock após aprovação', 'Receber e gerir pedidos de outras províncias', 'Confirmar a origem por GPS e pedir cotação de transporte'],
    requirements: 'Nome, telefone, província, NUIT, foto do BI e selfie do responsável. Empresas e cooperativas também apresentam alvará ou certidão.',
    next: 'Criar a conta → completar o registo do vendedor → aguardar a aprovação da AfriGlobal antes de publicar produtos.',
  },
} as const;

export function registrationPurpose(value: unknown): RegistrationPurpose {
  return value === 'shopper' || value === 'seller' ? value : 'customer';
}

export function registrationDestination(purpose: RegistrationPurpose): string {
  return purpose === 'shopper' ? '/compras/painel' : purpose === 'seller' ? '/mercado/painel' : '/conta';
}

export function requiresIdentityPhotos(purpose: RegistrationPurpose): boolean {
  return purpose !== 'customer';
}

export function hasIdentityPhotos(document: unknown, selfie: unknown): boolean {
  return Boolean(document && selfie);
}