import { act, renderHook, waitFor, cleanup } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useNotifications } from './useNotifications';

const mocks = vi.hoisted(() => ({ user: { id: 'account-a' } as { id: string } | null, from: vi.fn(), event: null as null | ((payload: any) => void) }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: mocks.user }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  from: mocks.from,
  channel: () => ({ on: (_: unknown, __: unknown, callback: (payload: any) => void) => {
    mocks.event = callback; return { subscribe: () => ({}) };
  } }), removeChannel: vi.fn(),
} }));

let rows: any[];
let count: number;
let failure: boolean;
let writeFailure: boolean;
let filters: [string, unknown][];
function query() {
  let head = false;
  let update = false;
  const chain: any = {
    select: (_: string, options?: { head?: boolean }) => { head = !!options?.head; return chain; },
    update: () => { update = true; return chain; },
    eq: (key: string, value: unknown) => { filters.push([key, value]); return chain; },
    order: () => chain, limit: () => chain,
    then: (resolve: (value: unknown) => void) => Promise.resolve(update
      ? { error: writeFailure ? new Error('write failed') : null }
      : { data: head ? null : rows, count: head ? count : null, error: failure ? new Error('read failed') : null }).then(resolve),
  };
  return chain;
}

describe('real account notifications', () => {
  beforeEach(() => {
    mocks.user = { id: 'account-a' }; rows = [{ id: 'notice-1', user_id: 'account-a', read: false }];
    count = 42; failure = false; writeFailure = false; filters = [];
    mocks.from.mockImplementation(query);
  });
  afterEach(cleanup);
  it('uses the real total of 42 unread events rather than the one preview row', async () => {
    const { result } = renderHook(useNotifications);
    await waitFor(() => expect(result.current.unread).toBe(42));
    expect(result.current.items).toHaveLength(1);
    expect(filters.filter(([key]) => key === 'user_id')).toEqual([['user_id', 'account-a'], ['user_id', 'account-a']]);
  });
  it('does not report a failed query as a genuine zero', async () => {
    failure = true;
    const { result } = renderHook(useNotifications);
    await waitFor(() => expect(result.current.error).toBe(true));
    expect(result.current.unread).toBeNull();
  });
  it('preserves unread state when marking as read fails', async () => {
    const { result } = renderHook(useNotifications);
    await waitFor(() => expect(result.current.unread).toBe(42));
    writeFailure = true;
    await act(async () => { await result.current.markAllRead(); });
    expect(result.current.items[0].read).toBe(false);
    expect(result.current.unread).toBe(42);
    expect(result.current.error).toBe(true);
  });
  it('reads back the persisted zero after a successful mark-read operation', async () => {
    const { result } = renderHook(useNotifications);
    await waitFor(() => expect(result.current.unread).toBe(42));
    count = 0; rows = [{ ...rows[0], read: true }];
    await act(async () => { await result.current.markAllRead(); });
    expect(result.current.unread).toBe(0);
    expect(result.current.items[0].read).toBe(true);
  });
  it('clears the prior account immediately on sign out', async () => {
    const { result, rerender } = renderHook(useNotifications);
    await waitFor(() => expect(result.current.unread).toBe(42));
    mocks.user = null; rerender();
    expect(result.current.items).toEqual([]);
    expect(result.current.unread).toBeNull();
  });
  it('refreshes the real total when another device updates an event', async () => {
    const { result } = renderHook(useNotifications);
    await waitFor(() => expect(result.current.unread).toBe(42));
    count = 41;
    act(() => { mocks.event?.({ eventType: 'UPDATE', new: rows[0] }); });
    await waitFor(() => expect(result.current.unread).toBe(41));
  });
});