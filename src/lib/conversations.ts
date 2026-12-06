import { supabase } from '@/integrations/supabase/client';
export type ConversationKind = 'shopper' | 'market' | 'shipment' | 'pickup' | 'support' | 'ai';
export const conversationNotice = 'Trate negociações, acordos e comprovativos na AfriGlobal. Assuntos tratados fora da plataforma ficam fora do nosso processo de acompanhamento e mediação, sem prejuízo dos direitos previstos na lei.';
export const kindLabels: Record<string, string> = { shopper: 'Compras internacionais', market: 'Mercado Nacional', shipment: 'Envio', pickup: 'Recolha', support: 'Apoio', ai: 'IA AfriGlobal', direct: 'Contacto', proposal: 'Proposta', business: 'Proposta comercial' };
export const allowedAttachmentTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg', 'audio/wav'];
export function validateConversationFile(file: Pick<File, 'size' | 'type'>) {
  return file.size > 0 && file.size <= 10 * 1024 * 1024 && allowedAttachmentTypes.includes(file.type);
}
export async function openConversation(kind: ConversationKind, reference: string | null, title: string) {
  const { data, error } = await supabase.rpc('open_conversation', { _kind: kind, _reference: reference, _title: title });
  if (error || !data) throw new Error('Não foi possível abrir esta conversa. Verifique se tem acesso ao pedido.');
  return data;
}