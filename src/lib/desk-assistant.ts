import { FunctionsHttpError } from '@supabase/supabase-js';

export type DeskFailure = 'credits' | 'access' | 'rate' | 'unavailable';
export async function deskFailure(data: unknown, failure: unknown): Promise<DeskFailure> {
  let code = data && typeof data === 'object' && 'error' in data ? data.error : undefined;
  let status: number | undefined;
  if (failure instanceof FunctionsHttpError) {
    status = failure.context.status;
    try { code = (await failure.context.clone().json()).error ?? code; } catch { /* Status still identifies the failure. */ }
  }
  if (status === 402 || code === 'no_credits') return 'credits';
  if (status === 403 || code === 'access_denied') return 'access';
  if (status === 429 || code === 'rate_limited') return 'rate';
  return 'unavailable';
}
export const deskFailureNotice: Record<DeskFailure, string> = {
  credits: 'O assistente automático está em pausa. Pode preencher os dados do envio ou conversar com a equipa.',
  access: 'O assistente automático está indisponível para esta consulta. Pode preencher os dados ou contactar a equipa.',
  rate: 'O assistente recebeu demasiados pedidos. Aguarde antes de tentar novamente; os dados do envio continuam disponíveis.',
  unavailable: 'Não foi possível obter uma resposta. O seu texto continua disponível; pode preencher os dados ou contactar a equipa.',
};