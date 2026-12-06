export function eligibleChatEvent(
  message: { sender_id: string; created_at: string },
  userId: string,
  kind: string,
  now = Date.now(),
) {
  const age = now - Date.parse(message.created_at);
  return message.sender_id === userId && kind !== 'ai' && Number.isFinite(age) && age >= 0 && age <= 10 * 60 * 1000;
}

export function chatEmailData(conversationId: string, createdAt: string, hasAttachment: boolean) {
  return {
    event: hasAttachment ? 'Nova mensagem com comprovativo' : 'Nova mensagem',
    occurredAt: new Date(createdAt).toLocaleString('pt-MZ', { timeZone: 'Africa/Maputo' }),
    conversationUrl: `https://afriglobalconnect.app/mensagens/${conversationId}`,
  };
}