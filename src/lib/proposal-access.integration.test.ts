// @vitest-environment node
import { createClient } from '@supabase/supabase-js';
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { describe, expect, it } from 'vitest';

const sessionPath = `${homedir()}/.cache/lovable-auth/session.json`;
const enabled = process.env.RUN_PROPOSAL_ACCESS_TESTS === '1' && existsSync(sessionPath);

describe.skipIf(!enabled)('proposal and contact access', () => {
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
    return { caller: client(session.access_token), anon: client(), userId: session.user.id };
  }

  it('requires sign-in before submitting a business proposal', async () => {
    const { anon } = clients();
    const result = await anon.rpc('submit_business_proposal', { _data: {} });
    expect(Boolean(result.error)).toBe(true);
  });

  it('requires registration before opening a conversation from a public profile', async () => {
    const { anon } = clients();
    const result = await anon.rpc('open_profile_conversation', { _profile_id: 'c4487c51-825f-4d2e-9d4b-994cc1aa318b', _kind: 'shopper' });
    expect(Boolean(result.error)).toBe(true);
  });

  it('refuses hidden or nonexistent profile targets even for signed-in accounts', async () => {
    const { caller } = clients();
    const result = await caller.rpc('open_profile_conversation', { _profile_id: '00000000-0000-0000-0000-000000000000', _kind: 'shopper' });
    expect(result.error?.message).toContain('profile unavailable');
  });

  it('does not permit client inserts to associate proposals with another conversation', async () => {
    const { caller, userId } = clients();
    const lead = { owner_id: userId, conversation_id: 'aae6b978-bd04-42d0-949d-0de85ac96fe7', company_name: 'Access validation', contact_name: 'Access validation', email: 'validation@example.invalid', phone: '000000', message: 'Must be rejected; not a commercial request.' };
    const result = await caller.from('business_leads').insert(lead);
    expect(Boolean(result.error)).toBe(true);
  });

  it('returns the same private contact code and refuses a conversation with oneself', async () => {
    const { caller, anon } = clients();
    const first = await caller.rpc('get_chat_contact_code');
    const second = await caller.rpc('get_chat_contact_code');
    expect(first.error).toBeNull();
    expect(typeof first.data).toBe('string');
    expect(first.data).toBe(second.data);
    if (!first.data) throw new Error('Contact code unavailable');
    const own = await caller.rpc('open_contact_conversation', { _code: first.data });
    expect(Boolean(own.error)).toBe(true);
    const anonymous = await anon.from('chat_contact_codes').select('code');
    expect(Boolean(anonymous.error) || anonymous.data?.length === 0).toBe(true);
  });
});