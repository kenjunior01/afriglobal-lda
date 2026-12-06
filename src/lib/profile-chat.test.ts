import { describe, expect, it } from 'vitest';
import { profileChatAccountPath } from './profile-chat';

describe('profile conversations require an account', () => {
  it('sends a new visitor to registration while preserving the profile', () => {
    const path = new URL(profileChatAccountPath('/compras/shopper/123', true), 'https://example.test');
    expect(path.pathname).toBe('/auth');
    expect(path.searchParams.get('mode')).toBe('signup');
    expect(path.searchParams.get('next')).toBe('/compras/shopper/123');
  });
  it('allows an existing account to sign in instead of registering again', () => {
    const path = new URL(profileChatAccountPath('/mercado', false), 'https://example.test');
    expect(path.pathname).toBe('/auth');
    expect(path.searchParams.has('mode')).toBe(false);
    expect(path.searchParams.get('next')).toBe('/mercado');
  });
});