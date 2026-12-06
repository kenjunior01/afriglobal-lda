// @vitest-environment node
import { createClient } from '@supabase/supabase-js';
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { describe, expect, it } from 'vitest';

const sessionPath = `${homedir()}/.cache/lovable-auth/session.json`;
const enabled = process.env.RUN_ARRIVAL_ACCESS_TESTS === '1' && existsSync(sessionPath);

describe.skipIf(!enabled)('arrival and feedback access', () => {
  function clients() {
    const config = Object.fromEntries(readFileSync('.env', 'utf8').split('\n').filter(line => line.includes('=')).map(line => {
      const at = line.indexOf('=');
      return [line.slice(0, at), line.slice(at + 1).replace(/^['"]|['"]$/g, '')];
    }));
    const session = process.env.LOVABLE_BROWSER_SUPABASE_SESSION_JSON ? JSON.parse(process.env.LOVABLE_BROWSER_SUPABASE_SESSION_JSON) : JSON.parse(readFileSync(sessionPath, 'utf8')).session;
    const client = (token?: string) => createClient(config.VITE_SUPABASE_URL, config.VITE_SUPABASE_PUBLISHABLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
      ...(token ? { global: { headers: { Authorization: `Bearer ${token}` } } } : {}),
    });
    return { caller: client(session.access_token), anon: client() };
  }

  it('does not let a non-provider schedule an arrival from a business conversation', async () => {
    const { caller } = clients();
    const result = await caller.rpc('schedule_conversation_arrival', {
      _conversation_id: 'aae6b978-bd04-42d0-949d-0de85ac96fe7',
      _expected_at: new Date(Date.now() + 60 * 60 * 1000).toISOString(), _note: 'Must be rejected',
    });
    expect(result.error?.message).toContain('current shopper or seller required');
  });

  it('does not permit feedback without a real accessible arrival', async () => {
    const { caller } = clients();
    const result = await caller.rpc('submit_arrival_feedback', {
      _arrival_id: '00000000-0000-0000-0000-000000000000', _delivered: true,
      _condition: 'good', _rating: 5, _comment: 'Must be rejected',
    });
    expect(result.error?.message).toContain('buyer feedback access required');
  });

  it('does not expose the reminder processor or arrival tables anonymously', async () => {
    const { anon } = clients();
    const process = await anon.rpc('process_arrival_notifications');
    expect(Boolean(process.error)).toBe(true);
    const arrivals = await anon.from('conversation_arrivals').select('id');
    expect(Boolean(arrivals.error) || arrivals.data?.length === 0).toBe(true);
  });
});
