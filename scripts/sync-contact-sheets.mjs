// Replays saved contacts into Sheets. Safe to rerun: the receiver deduplicates IDs.
import { parseArgs } from 'node:util';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import nextEnv from '@next/env';

export async function sendContactToSheets(record, config, fetcher = fetch) {
  if (!config.secret) throw new Error('Set CONTACT_SHEETS_WEBHOOK_SECRET.');
  let url;
  try { url = new URL(config.url); } catch { throw new Error('Set CONTACT_SHEETS_WEBHOOK_URL to the deployed Apps Script URL.'); }
  if (url.protocol !== 'https:' || url.hostname !== 'script.google.com' ||
      !/^\/macros\/s\/[^/]+\/exec$/.test(url.pathname) || url.username || url.password) {
    throw new Error('Use the https://script.google.com/macros/s/.../exec deployment URL.');
  }
  url.searchParams.set('token', config.secret);
  let response;
  try {
    response = await fetcher(url.toString(), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      redirect: 'follow', signal: AbortSignal.timeout(30000),
      body: JSON.stringify({ type: 'INSERT', schema: 'public', table: 'contact_submissions', record }),
    });
  } catch {
    // Network errors may contain the URL/token; never propagate them to logs.
    throw new Error('Sheets request failed or timed out. Rerun to recover.');
  }
  if (!response.ok) throw new Error(`Sheets returned HTTP ${response.status}.`);
  const acknowledgement = await response.json().catch(() => null);
  if (acknowledgement?.ok !== true || acknowledgement.id !== record.id ||
      !['inserted', 'duplicate'].includes(acknowledgement.result)) {
    // Do not echo arbitrary remote errors or HTML login pages.
    throw new Error('Sheets did not acknowledge the contact. Check script configuration and execution logs.');
  }
  return acknowledgement.result;
}

export async function replayContacts(records, send, { dryRun = false, onProgress = () => {} } = {}) {
  const counts = { total: 0, inserted: 0, duplicate: 0 };
  for await (const record of records) {
    if (!dryRun) {
      const result = await send(record);
      if (!['inserted', 'duplicate'].includes(result)) throw new Error('Unexpected Sheets acknowledgement.');
      counts[result]++;
    }
    counts.total++;
    onProgress(counts.total);
  }
  return counts;
}

export async function* savedContacts(supabase, { since, id } = {}) {
  let cursor;
  while (true) {
    let query = supabase.from('contact_submissions')
      .select('id,created_at,name,email,phone,use_case')
      .order('id', { ascending: true }).limit(100);
    if (cursor) query = query.gt('id', cursor);
    if (since) query = query.gte('created_at', since);
    if (id) query = query.eq('id', id);
    const { data, error } = await query;
    if (error) throw new Error('Could not read saved contacts. Check Supabase credentials and table access.');
    if (!data?.length) return;
    for (const record of data) yield record;
    cursor = data.at(-1).id;
    if (data.length < 100) return;
  }
}

async function main() {
  const { values } = parseArgs({ options: {
    'dry-run': { type: 'boolean', default: false },
    since: { type: 'string' }, id: { type: 'string' }, help: { type: 'boolean', default: false },
  } });
  if (values.help) {
    console.log('Usage: node scripts/sync-contact-sheets.mjs [--dry-run] [--since ISO_TIMESTAMP] [--id SUBMISSION_UUID]');
    return;
  }
  if (values.since && !Number.isFinite(Date.parse(values.since))) throw new Error('--since must be an ISO date or timestamp.');
  if (values.id && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(values.id)) throw new Error('--id must be a submission UUID.');
  nextEnv.loadEnvConfig(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), false);
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.');
  const config = { url: process.env.CONTACT_SHEETS_WEBHOOK_URL, secret: process.env.CONTACT_SHEETS_WEBHOOK_SECRET };
  if (!values['dry-run'] && (!config.url || !config.secret)) throw new Error('Set CONTACT_SHEETS_WEBHOOK_URL and CONTACT_SHEETS_WEBHOOK_SECRET.');
  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const counts = await replayContacts(savedContacts(supabase, {
    since: values.since ? new Date(values.since).toISOString() : undefined, id: values.id?.toLowerCase(),
  }), record => sendContactToSheets(record, config), {
    dryRun: values['dry-run'],
    onProgress: total => { if (total % 25 === 0) console.log(`Processed ${total} saved contacts.`); },
  });
  console.log(values['dry-run'] ? `Dry run: ${counts.total} saved contacts; no data sent to Google.` : `Complete: ${counts.inserted} inserted, ${counts.duplicate} already present, ${counts.total} total.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
