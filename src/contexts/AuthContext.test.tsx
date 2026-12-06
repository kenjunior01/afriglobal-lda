import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider, useAuth } from './AuthContext';

const mocks = vi.hoisted(() => ({
  signUp: vi.fn(), signIn: vi.fn(), getSession: vi.fn(), getUser: vi.fn(), rpc: vi.fn(), oauth: vi.fn(), supabaseOauth: vi.fn(),
}));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  auth: { signUp: mocks.signUp, signInWithPassword: mocks.signIn, getSession: mocks.getSession, getUser: mocks.getUser, signInWithOAuth: mocks.supabaseOauth,
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: vi.fn() } } }), signOut: vi.fn() }, rpc: mocks.rpc,
} }));
vi.mock('@/integrations/lovable/index', () => ({ lovable: { auth: { signInWithOAuth: mocks.oauth } } }));

describe('authentication contract', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSession.mockResolvedValue({ data: { session: null } });
    mocks.getUser.mockResolvedValue({ data: { user: null }, error: null });
    mocks.rpc.mockResolvedValue({ data: false, error: null });
    mocks.oauth.mockResolvedValue({ redirected: true, error: null });
    mocks.supabaseOauth.mockResolvedValue({ data: {}, error: null });
  });
  it('keeps email signup signed out until confirmation and preserves shopper purpose', async () => {
    mocks.signUp.mockResolvedValue({ data: { session: null }, error: null });
    const { result } = renderHook(useAuth, { wrapper: AuthProvider });
    await waitFor(() => expect(result.current.loading).toBe(false));
    let response;
    await act(async () => { response = await result.current.signUp('client@example.test', 'test-password', 'Client', '/auth', 'shopper'); });
    expect(response).toEqual({ error: null, hasSession: false });
    expect(result.current.user).toBeNull();
    expect(mocks.signUp).toHaveBeenCalledWith(expect.objectContaining({ options: {
      emailRedirectTo: `${window.location.origin}/auth`, data: { full_name: 'Client', registration_purpose: 'shopper' },
    } }));
  });
  it('uses Supabase directly for Google', async () => {
    const { result } = renderHook(useAuth, { wrapper: AuthProvider });
    await act(async () => { await result.current.signInWithProvider('google'); });
    expect(mocks.supabaseOauth).toHaveBeenCalledWith({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth`,
        queryParams: { access_type: 'offline', prompt: 'select_account' },
      },
    });
  });
  it.each(['apple', 'microsoft', 'lovable'] as const)('uses Lovable for %s', async provider => {
    const { result } = renderHook(useAuth, { wrapper: AuthProvider });
    await act(async () => { await result.current.signInWithProvider(provider); });
    expect(mocks.oauth).toHaveBeenCalledWith(provider, { redirect_uri: `${window.location.origin}/auth` });
  });
  it('settles loading when session lookup fails', async () => {
    mocks.getSession.mockRejectedValue(new Error('network unavailable'));
    const { result } = renderHook(useAuth, { wrapper: AuthProvider });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.user).toBeNull();
  });
  it('does not trust an invalid stored session', async () => {
    mocks.getSession.mockResolvedValue({ data: { session: { user: { id: 'invalid' } } } });
    mocks.getUser.mockResolvedValue({ data: { user: null }, error: new Error('invalid token') });
    const { result } = renderHook(useAuth, { wrapper: AuthProvider });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.user).toBeNull();
    expect(result.current.isAdmin).toBe(false);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
});