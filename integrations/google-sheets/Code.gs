// Paste into a Google Apps Script project and deploy as a Web app.
// Configure SPREADSHEET_ID, SHEET_NAME, and WEBHOOK_SECRET in Script Properties.
const CONTACT_HEADERS = ['ID', 'Fecha', 'Nombre', 'Email', 'Teléfono', 'Modelo de interés'];

function contactResponse(result) {
  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

function contactText(value) {
  // Prefix formula-like strings, including international phone numbers.
  return /^[\s]*[=+\-@']/.test(value) ? "'" + value : value;
}

function doPost(e) {
  const properties = PropertiesService.getScriptProperties();
  const secret = properties.getProperty('WEBHOOK_SECRET');
  if (!secret || !e || !e.parameter || e.parameter.token !== secret) {
    return contactResponse({ ok: false, error: 'unauthorized' });
  }

  let record;
  try {
    const event = JSON.parse(e.postData.contents);
    if (event.type !== 'INSERT' || event.schema !== 'public' || event.table !== 'contact_submissions') {
      throw new Error('Unexpected event');
    }
    record = event.record;
    if (!record || typeof record.id !== 'string' ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(record.id) ||
        typeof record.created_at !== 'string' || !/^\d{4}-\d{2}-\d{2}T/.test(record.created_at) ||
        !Number.isFinite(Date.parse(record.created_at))) {
      throw new Error('Invalid contact');
    }
    record.id = record.id.toLowerCase();
    ['name', 'email', 'phone', 'use_case'].forEach(function (key) {
      if (typeof record[key] !== 'string' || !record[key].trim() || record[key].length > 49000) {
        throw new Error('Invalid contact field');
      }
    });
  } catch (_) {
    return contactResponse({ ok: false, error: 'invalid_event' });
  }

  const spreadsheetId = properties.getProperty('SPREADSHEET_ID');
  const sheetName = properties.getProperty('SHEET_NAME') || 'Contactos';
  if (!spreadsheetId) return contactResponse({ ok: false, error: 'missing_configuration' });

  // Serialize the duplicate check and write, including simultaneous deliveries.
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return contactResponse({ ok: false, error: 'busy' });
  try {
    const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
    const sheet = spreadsheet.getSheetByName(sheetName) || spreadsheet.insertSheet(sheetName);
    const lastRow = sheet.getLastRow();
    if (lastRow === 0) {
      sheet.getRange(1, 1, 1, CONTACT_HEADERS.length).setValues([CONTACT_HEADERS]);
      sheet.setFrozenRows(1);
    } else {
      const headers = sheet.getRange(1, 1, 1, CONTACT_HEADERS.length).getValues()[0];
      if (!CONTACT_HEADERS.every(function (header, index) { return headers[index] === header; })) {
        return contactResponse({ ok: false, error: 'incompatible_headers' });
      }
      if (lastRow > 1) {
        const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
        if (ids.some(function (row) { return String(row[0]).toLowerCase() === record.id; })) {
          return contactResponse({ ok: true, id: record.id, result: 'duplicate' });
        }
      }
    }

    const nextRow = Math.max(lastRow + 1, 2);
    const maxRows = sheet.getMaxRows();
    if (nextRow > maxRows) sheet.insertRowsAfter(maxRows, nextRow - maxRows);
    sheet.getRange(nextRow, 3, 1, 4).setNumberFormat('@');
    sheet.getRange(nextRow, 2, 1, 1).setNumberFormat('dd/MM/yyyy HH:mm');
    sheet.getRange(nextRow, 1, 1, CONTACT_HEADERS.length).setValues([[
      record.id, new Date(record.created_at), contactText(record.name),
      contactText(record.email), contactText(record.phone), contactText(record.use_case),
    ]]);
    // Commit writes before releasing the lock to keep retries idempotent.
    SpreadsheetApp.flush();
    return contactResponse({ ok: true, id: record.id, result: 'inserted' });
  } catch (_) {
    // Never log the payload, URL, token, or contact details.
    console.error('Contact Sheets write failed; replay the submission from Supabase.');
    return contactResponse({ ok: false, error: 'write_failed' });
  } finally {
    lock.releaseLock();
  }
}
