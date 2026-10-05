import assert from 'node:assert/strict';
import test from 'node:test';
import { sendContactToSheets, replayContacts } from '../../scripts/sync-contact-sheets.mjs';

const record = { id: '617fa3e7-59c7-411f-9783-2a18d2fc70b4', created_at: '2026-10-05T12:30:00Z', name: 'Ana', email: 'ana@example.com', phone: '+54 9 11 0123-4567', use_case: 'Nómada' };
const config = { url: 'https://script.google.com/macros/s/example/exec', secret: 'test-secret' };

test('sends the Supabase insert event and requires an acknowledgement for the same ID', async () => {
  let request;
  const result = await sendContactToSheets(record, config, async (url, options) => {
    request = new Request(url, options);
    return Response.json({ ok: true, id: record.id, result: 'inserted' });
  });
  assert.equal(result, 'inserted');
  assert.equal(request.method, 'POST');
  assert.equal(new URL(request.url).searchParams.get('token'), 'test-secret');
  assert.deepEqual(await request.json(), { type: 'INSERT', schema: 'public', table: 'contact_submissions', record });
});

test('treats duplicate acknowledgement as successful recovery', async () => {
  assert.equal(await sendContactToSheets(record, config, async () => Response.json({ ok: true, id: record.id, result: 'duplicate' })), 'duplicate');
});

test('rejects HTTP, application, invalid JSON, and mismatched-ID failures without exposing secrets', async () => {
  for (const response of [
    new Response('bad gateway', { status: 502 }),
    Response.json({ ok: false, error: 'write_failed' }),
    new Response('<html>Sign in to Google</html>'),
    Response.json({ ok: true, id: 'different-id', result: 'inserted' }),
  ]) {
    await assert.rejects(sendContactToSheets(record, config, async () => response), error => {
      assert.ok(!error.message.includes('test-secret'));
      assert.ok(!error.message.includes('ana@example.com'));
      return true;
    });
  }
});

test('rejects a missing secret or an endpoint outside Google Apps Script before sending data', async () => {
  let calls = 0;
  for (const settings of [{ ...config, secret: '' }, { ...config, url: 'https://example.com/exec' }, { ...config, url: 'https://script.google.com/macros/s/example/dev' }]) {
    await assert.rejects(sendContactToSheets(record, settings, async () => { calls++; return Response.json({}); }));
  }
  assert.equal(calls, 0);
});

async function* contacts() { yield record; yield { ...record, id: '617fa3e7-59c7-411f-9783-2a18d2fc70b5' }; }

test('dry run counts saved contacts without sending personal data', async () => {
  let calls = 0;
  assert.deepEqual(await replayContacts(contacts(), async () => { calls++; }, { dryRun: true }), { total: 2, inserted: 0, duplicate: 0 });
  assert.equal(calls, 0);
});

test('replay reports inserted and duplicate rows and stops on failure', async () => {
  assert.deepEqual(await replayContacts(contacts(), async row => row.id === record.id ? 'duplicate' : 'inserted'), { total: 2, inserted: 1, duplicate: 1 });
  let calls = 0;
  await assert.rejects(replayContacts(contacts(), async () => { calls++; throw new Error('outage'); }), /outage/);
  assert.equal(calls, 1);
});
