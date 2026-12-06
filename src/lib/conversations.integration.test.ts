// @vitest-environment node
import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { describe, expect, it } from 'vitest';

const roomId = process.env.CHAT_TEST_ROOM_ID;
const privateRoomId = process.env.CHAT_TEST_PRIVATE_ROOM_ID;
const enabled = Boolean(roomId && privateRoomId && process.env.LOVABLE_BROWSER_SUPABASE_SESSION_JSON);

describe.skipIf(!enabled)('private conversations: authorized two-account checks', () => {
  function clients() {
    const config = Object.fromEntries(readFileSync('.env', 'utf8').split('\n').filter(line => line.includes('=')).map(line => {
      const at = line.indexOf('=');
      return [line.slice(0, at), line.slice(at + 1).replace(/^['"]|['"]$/g, '')];
    }));
    const primary = JSON.parse(process.env.LOVABLE_BROWSER_SUPABASE_SESSION_JSON || '{}');
    const second = JSON.parse(readFileSync(`${homedir()}/.cache/lovable-auth/session.json`, 'utf8')).session;
    const options = { auth: { persistSession: false, autoRefreshToken: false } };
    const client = (token?: string) => createClient(config.VITE_SUPABASE_URL, config.VITE_SUPABASE_PUBLISHABLE_KEY, {
      ...options, ...(token ? { global: { headers: { Authorization: `Bearer ${token}` } } } : {}),
    });
    return { admin: client(primary.access_token), owner: client(second.access_token), anon: client(), adminId: primary.user.id };
  }

  it('reads shared messages and downloads private evidence for both authorized accounts', async () => {
    const { admin, owner } = clients();
    for (const client of [admin, owner]) {
      const messages = await client.from('conversation_messages').select('id').eq('conversation_id', roomId);
      expect(messages.error === null).toBe(true);
      expect((messages.data || []).length).toBeGreaterThanOrEqual(3);
      const attachments = await client.from('conversation_attachments').select('path').eq('conversation_id', roomId);
      const path = attachments.data?.[0]?.path;
      expect(Boolean(path)).toBe(true);
      if (!path) throw new Error('Missing test evidence');
      const download = await client.storage.from('conversation-files').download(path);
      expect(download.error === null).toBe(true);
      expect((download.data?.size || 0) > 0).toBe(true);
    }
  });

  it('denies the second account access to the first account private support conversation', async () => {
    const { owner, admin } = clients();
    const authorized = await admin.from('conversations').select('id').eq('id', privateRoomId);
    expect(authorized.data?.length).toBe(1);
    const result = await owner.from('conversations').select('id').eq('id', privateRoomId);
    expect(result.data?.length).toBe(0);
    const send = await owner.rpc('send_conversation_message', { _conversation_id: privateRoomId, _message_id: crypto.randomUUID(), _body: 'Unauthorized test' });
    expect(Boolean(send.error)).toBe(true);
    const receipts = await owner.rpc('mark_conversation_read', { _id: privateRoomId });
    expect(Boolean(receipts.error)).toBe(true);
  });

  it('denies anonymous message reads and private evidence downloads', async () => {
    const { anon, owner } = clients();
    const result = await anon.from('conversation_messages').select('id').eq('conversation_id', roomId);
    expect(Boolean(result.error) || result.data?.length === 0).toBe(true);
    const attachment = await owner.from('conversation_attachments').select('path').eq('conversation_id', roomId).limit(1).single();
    if (!attachment.data) throw new Error('Missing test evidence');
    const download = await anon.storage.from('conversation-files').download(attachment.data.path);
    expect(Boolean(download.error)).toBe(true);
  });

  it('denies authenticated non-participants private evidence access', async () => {
    const { admin, owner, adminId } = clients();
    const path = `${privateRoomId}/${adminId}/${crypto.randomUUID()}.pdf`;
    const pdf = new Blob(['%PDF-1.4\n%%EOF'], { type: 'application/pdf' });
    const upload = await admin.storage.from('conversation-files').upload(path, pdf, { contentType: 'application/pdf' });
    expect(upload.error === null).toBe(true);
    const send = await admin.rpc('send_conversation_message', { _conversation_id: privateRoomId, _message_id: crypto.randomUUID(), _body: 'Comprovativo privado — teste de permissões', _attachment: { path, file_name: 'teste-privado.pdf', byte_size: pdf.size, mime_type: 'application/pdf', category: 'payment' } });
    expect(send.error === null).toBe(true);
    const download = await owner.storage.from('conversation-files').download(path);
    expect(Boolean(download.error)).toBe(true);
    const signed = await owner.storage.from('conversation-files').createSignedUrl(path, 60);
    expect(Boolean(signed.error)).toBe(true);
    const remove = await admin.storage.from('conversation-files').remove([path]);
    // Storage may silently ignore unauthorized deletions: verify evidence remains.
    const kept = await admin.storage.from('conversation-files').download(path);
    expect(kept.error === null).toBe(true);
    expect(remove.data?.length || 0).toBe(0);
  });

  it('rejects sender impersonation and preserves sent messages against edits and deletion', async () => {
    const { owner, adminId } = clients();
    const forged = await owner.from('conversation_messages').insert({ conversation_id: roomId, sender_id: adminId, body: 'Forged test' });
    expect(Boolean(forged.error)).toBe(true);
    const existing = await owner.from('conversation_messages').select('id,body').eq('conversation_id', roomId).limit(1).single();
    if (!existing.data) throw new Error('Missing test message');
    await owner.from('conversation_messages').update({ body: 'Tampered test' }).eq('id', existing.data.id);
    await owner.from('conversation_messages').delete().eq('id', existing.data.id);
    const unchanged = await owner.from('conversation_messages').select('body').eq('id', existing.data.id).single();
    expect(unchanged.data?.body).toBe(existing.data.body);
  });

  it('rolls back the message when an evidence file was not uploaded', async () => {
    const { owner } = clients();
    const id = crypto.randomUUID();
    const result = await owner.rpc('send_conversation_message', { _conversation_id: roomId, _message_id: id, _body: 'Atomic rollback test', _attachment: { path: 'missing.pdf', file_name: 'missing.pdf', byte_size: 1, mime_type: 'application/pdf', category: 'payment' } });
    expect(Boolean(result.error)).toBe(true);
    const rows = await owner.from('conversation_messages').select('id').eq('id', id);
    expect(rows.data?.length).toBe(0);
  });
});