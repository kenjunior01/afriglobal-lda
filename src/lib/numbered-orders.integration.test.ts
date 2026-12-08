// @vitest-environment node
import { createClient } from '@supabase/supabase-js';
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { describe, expect, it } from 'vitest';

const path = `${homedir()}/.cache/lovable-auth/session.json`;
describe.skipIf(process.env.RUN_ORDER_ACCESS_TESTS !== '1' || !existsSync(path))('numbered order oversight', () => {
  if (process.env.RUN_ORDER_ACCESS_TESTS !== '1' || !existsSync(path)) return;
  if (!existsSync('.env')) return;
  const config = Object.fromEntries(readFileSync('.env', 'utf8').split('\n').filter(line => line.includes('=')).map(line => {
    const at = line.indexOf('='); return [line.slice(0, at), line.slice(at + 1).replace(/^['"]|['"]$/g, '')];
  }));
  const session = JSON.parse(readFileSync(path, 'utf8')).session;
  const client = (token?: string) => createClient(config.VITE_SUPABASE_URL, config.VITE_SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    ...(token ? { global: { headers: { Authorization: `Bearer ${token}` } } } : {}),
  });
  const caller = client(session.access_token);
  it('every existing order has a unique numbered reference', async () => {
    const result = await caller.rpc('admin_search_orders', { _search: '' });
    expect(result.error).toBeNull();
    expect((result.data || []).length).toBeGreaterThan(0);
    const numbers = (result.data || []).map(order => order.order_number);
    expect(numbers.every(number => /^AG-\d{8}$/.test(number))).toBe(true);
    expect(new Set(numbers).size).toBe(numbers.length);
  });
  it('a saved order is found by its exact number', async () => {
    const orders = await caller.rpc('admin_search_orders', { _search: '' });
    const order = orders.data?.[0];
    expect(order).toBeDefined();
    if (!order) return;
    const result = await caller.rpc('admin_search_orders', { _search: order.order_number });
    expect(result.data?.map(item => item.order_id)).toContain(order.order_id);
  });
  it('an administrator is not the provider of a business arrival estimate', async () => {
    const result = await caller.rpc('can_define_arrival', { _conversation_id: 'aae6b978-bd04-42d0-949d-0de85ac96fe7' });
    expect(result.error).toBeNull(); expect(result.data).toBe(false);
  });
  it('anonymous callers cannot search or resolve private orders', async () => {
    const anon = client();
    const search = await anon.rpc('admin_search_orders', { _search: '' });
    const review = await anon.rpc('admin_review_conversation_report', { _id: '00000000-0000-0000-0000-000000000000', _status: 'resolved', _response: 'Must be refused' });
    expect(Boolean(search.error)).toBe(true); expect(Boolean(review.error)).toBe(true);
  });
});