import { describe, expect, it } from 'vitest';
import { chatEmailData, eligibleChatEvent } from '../../supabase/functions/chat-message-notify/policy';

const now = Date.parse('2026-11-01T23:24:00Z');
const message = { sender_id: 'sender', created_at: '2026-11-01T23:23:00Z' };
describe('Private chat email alerts', () => {
  it('only permits the persisted message sender', () => {
    expect(eligibleChatEvent(message, 'sender', 'support', now)).toBe(true);
    expect(eligibleChatEvent(message, 'another-user', 'support', now)).toBe(false);
  });
  it('does not notify the team about private AI threads', () => {
    expect(eligibleChatEvent(message, 'sender', 'ai', now)).toBe(false);
  });
  it('prevents replaying old or invalid events', () => {
    expect(eligibleChatEvent({ ...message, created_at: '2026-10-31T23:24:00Z' }, 'sender', 'support', now)).toBe(false);
    expect(eligibleChatEvent({ ...message, created_at: 'invalid' }, 'sender', 'support', now)).toBe(false);
  });
  it('keeps evidence private and points only to the professional domain', () => {
    expect(chatEmailData('room-id', message.created_at, true)).toEqual({
      event: 'Nova mensagem com comprovativo', occurredAt: new Date(message.created_at).toLocaleString('pt-MZ', { timeZone: 'Africa/Maputo' }),
      conversationUrl: 'https://afriglobalconnect.app/mensagens/room-id',
    });
    expect(Object.keys(chatEmailData('room-id', message.created_at, false)).sort()).toEqual(['conversationUrl', 'event', 'occurredAt']);
  });
});