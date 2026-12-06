import { expect, it } from 'vitest';
import { requestAccountPath, validContactCode } from './chat-actions';
it('requires an account before requesting a quote', () => {
  expect(requestAccountPath(undefined, '/cotar')).toBe('/auth?next=%2Fcotar');
  expect(requestAccountPath('account-id', '/cotar')).toBeNull();
});
it('requires an account before requesting a business proposal', () => {
  expect(requestAccountPath(undefined, '/empresas')).toBe('/auth?next=%2Fempresas');
  expect(requestAccountPath('account-id', '/empresas')).toBeNull();
});
it('accepts only a shared contact code, not emails or telephone numbers', () => {
  expect(validContactCode('ab123456-1234-4321-abcd-123456789012')).toBe(true);
  expect(validContactCode('person@example.com')).toBe(false);
  expect(validContactCode('+258848547887')).toBe(false);
});