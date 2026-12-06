import { expect, it } from 'vitest';
import { validateConversationFile } from './conversations';
it('allows private PDF and image evidence up to 10 MB', () => {
  expect(validateConversationFile({ size: 10485760, type: 'application/pdf' })).toBe(true);
  expect(validateConversationFile({ size: 10485761, type: 'application/pdf' })).toBe(false);
  expect(validateConversationFile({ size: 10, type: 'text/html' })).toBe(false);
});
it('rejects empty files and executable attachments', () => {
  expect(validateConversationFile({ size: 0, type: 'image/jpeg' })).toBe(false);
  expect(validateConversationFile({ size: 100, type: 'application/javascript' })).toBe(false);
});
it('allows private voice messages up to 10 MB and rejects oversized audio', () => {
  expect(validateConversationFile({ size: 10485760, type: 'audio/webm' })).toBe(true);
  expect(validateConversationFile({ size: 10485761, type: 'audio/webm' })).toBe(false);
  expect(validateConversationFile({ size: 100, type: 'audio/mp4' })).toBe(true);
});