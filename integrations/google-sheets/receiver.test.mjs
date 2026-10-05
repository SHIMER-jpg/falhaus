import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source = readFileSync(new URL('./Code.gs', import.meta.url), 'utf8');
const record = {
  id: '617fa3e7-59c7-411f-9783-2a18d2fc70b4', created_at: '2026-10-05T12:30:00Z',
  name: 'Ana Díaz', email: 'ana@example.com', phone: '+54 9 11 0123-4567', use_case: 'Nómada',
};
const headers = ['ID', 'Fecha', 'Nombre', 'Email', 'Teléfono', 'Modelo de interés'];

// Doubles replace only Google's hosted APIs; execute the actual deployed script.
function receiver({ rows = [], secret = 'test-secret', busy = false, failWrite = false } = {}) {
  let locked = false;
  let released = 0;
  let opened = 0;
  let maxRows = 1000;
  const sheet = {
    getLastRow: () => rows.length,
    getMaxRows: () => maxRows,
    insertRowsAfter(after, count) { assert.equal(after, maxRows); maxRows += count; },
    getRange(row, col, count, width) {
      if (row + count - 1 > maxRows) throw new Error('Range exceeds sheet size');
      return {
        getValues: () => Array.from({ length: count }, (_, i) => (rows[row - 1 + i] || []).slice(col - 1, col - 1 + width)),
        setNumberFormat() { return this; },
        setValues(values) {
          assert.equal(locked, true, 'writes must be serialized');
          if (failWrite) throw new Error('Simulated Google outage');
          values.forEach((value, i) => { rows[row - 1 + i] = [...value]; });
          return this;
        },
      };
    },
    setFrozenRows() {},
  };
  const context = vm.createContext({
    PropertiesService: { getScriptProperties: () => ({ getProperty: key => ({ WEBHOOK_SECRET: secret, SPREADSHEET_ID: 'test-sheet', SHEET_NAME: 'Contactos' })[key] }) },
    LockService: { getScriptLock: () => ({ tryLock: () => { locked = !busy; return locked; }, releaseLock: () => { locked = false; released++; } }) },
    SpreadsheetApp: { openById: () => { opened++; return { getSheetByName: () => sheet }; }, flush() {} },
    ContentService: { MimeType: { JSON: 'application/json' }, createTextOutput: text => ({ setMimeType: () => text }) },
    console: { error() {} },
  });
  vm.runInContext(source, context);
  return {
    rows, get released() { return released; }, get opened() { return opened; },
    post(payload = { type: 'INSERT', schema: 'public', table: 'contact_submissions', record }, token = 'test-secret') {
      return JSON.parse(context.doPost({ parameter: { token }, postData: { contents: JSON.stringify(payload) } }));
    },
  };
}

test('appends a contact with a sortable date and preserves phone text', () => {
  const app = receiver();
  assert.deepEqual(app.post(), { ok: true, id: record.id, result: 'inserted' });
  assert.deepEqual(app.rows[0], headers);
  assert.equal(app.rows.length, 2);
  assert.equal(app.rows[1][0], record.id);
  assert.equal(app.rows[1][1].toISOString(), '2026-10-05T12:30:00.000Z');
  assert.deepEqual(app.rows[1].slice(2), ['Ana Díaz', 'ana@example.com', "'+54 9 11 0123-4567", 'Nómada']);
  assert.equal(app.released, 1);
});

test('redelivering the same submission does not append a duplicate', () => {
  const app = receiver();
  app.post();
  assert.deepEqual(app.post(), { ok: true, id: record.id, result: 'duplicate' });
  assert.equal(app.rows.length, 2);
  assert.equal(app.released, 2);
});

test('rejects missing or incorrect secrets without opening the spreadsheet', () => {
  for (const token of ['', 'wrong']) {
    const app = receiver();
    assert.equal(app.post(undefined, token).ok, false);
    assert.equal(app.opened, 0);
  }
  assert.equal(receiver({ secret: '' }).post().ok, false);
});

test('rejects other tables, updates, malformed records, and invalid dates', () => {
  for (const changes of [
    { table: 'models' }, { schema: 'private' }, { type: 'UPDATE' },
    { record: { ...record, id: '../bad' } }, { record: { ...record, created_at: 'bad date' } },
    { record: { ...record, name: '' } }, { record: { ...record, phone: 1234 } },
  ]) {
    const app = receiver();
    assert.equal(app.post({ type: 'INSERT', schema: 'public', table: 'contact_submissions', record, ...changes }).ok, false);
    assert.equal(app.rows.length, 0);
  }
});

test('stores formula-looking contact fields as literal text', () => {
  const app = receiver();
  assert.equal(app.post({ type: 'INSERT', schema: 'public', table: 'contact_submissions', record: {
    ...record, name: '=IMPORTXML("https://example.com","x")', email: '@name@example.com', use_case: '  =1+1',
  } }).ok, true);
  assert.deepEqual(app.rows[1].slice(2), ["'=IMPORTXML(\"https://example.com\",\"x\")", "'@name@example.com", "'+54 9 11 0123-4567", "'  =1+1"]);
});

test('refuses writes if another request holds the lock or existing headers are incompatible', () => {
  const busy = receiver({ busy: true });
  assert.equal(busy.post().ok, false);
  assert.equal(busy.rows.length, 0);
  const app = receiver({ rows: [['Unrelated data']] });
  assert.equal(app.post().ok, false);
  assert.deepEqual(app.rows, [['Unrelated data']]);
});

test('reports a Sheets outage and releases its lock', () => {
  const app = receiver({ rows: [headers], failWrite: true });
  assert.equal(app.post().ok, false);
  assert.equal(app.rows.length, 1);
  assert.equal(app.released, 1);
});

test('extends a full sheet before appending the next contact', () => {
  const app = receiver({ rows: [headers, ...Array.from({ length: 999 }, (_, index) => [`existing-${index}`])] });
  assert.equal(app.post().ok, true);
  assert.equal(app.rows.length, 1001);
  assert.equal(app.rows[1000][0], record.id);
});
