# Contact submissions → Google Sheets

The website already saves every contact in Supabase. An `INSERT` database webhook sends each saved record to `Code.gs`, which appends it to the `Contactos` tab. This does not change the public form or delay its response. Supabase remains the source of truth.

Columns: **ID · Fecha · Nombre · Email · Teléfono · Modelo de interés**. Dates are actual spreadsheet dates; phone numbers remain text. The receiver rejects unexpected events, authenticates a shared secret, and serializes its duplicate check and write. Replaying an ID already in column A does not create another row.

## Live Google resources

- [Falhaus — Contactos](https://docs.google.com/spreadsheets/d/1W6aN-do-LFBcVVCzxkPPxKuKOHFIsCff51mGmNfFiRU/edit), in the `ChatGPT` folder of the connected Google Drive.
- [Receiver project](https://script.google.com/home/projects/1cL4uPaQIGoIKfhFv4vo5wzwr-xA2Xeh-YX-jQzK_HoMWQ5in0TJ2x2T7/edit), deployed as version 1 on October 5, 2026. The Sheet stays private.
- Automatic delivery is enabled in Supabase project `vuvjtayidlxmpudkrkay`. A real form submission reached the Sheet, and replaying the same ID was acknowledged as a duplicate.
- All 120 existing contacts were copied. After a replay request timed out, the remaining rows were appended through the connected Sheets API. The final ID and field comparison found no missing contacts, duplicate IDs, or mismatched name/email/phone/model values.

The live database uses the private trigger in [`webhook.sql`](./webhook.sql). It reads the authenticated receiver URL from Supabase Vault under `contact_sheets_webhook_url`; no secret is embedded in source or the trigger definition. The function has a fixed search path and queues requests through `pg_net`. Queue failures leave the saved contact intact and can be recovered with the replay command below.

## 1. Create the Sheet and deploy the receiver

1. Use a Google Sheet named **Falhaus — Contactos** with a tab called **Contactos**. Leave it empty or use exactly the six headers above in row 1. Keep column A intact; it is used for duplicate detection. Do not move the header row or rename/reorder the columns. Use filter views to sort safely.
2. Set the spreadsheet timezone to **Buenos Aires (GMT−03:00)** under **File → Settings**.
3. Open **Extensions → Apps Script**. Paste the contents of [`Code.gs`](./Code.gs) into the script editor.
4. Under **Project Settings → Script Properties**, set:

   | Property | Value |
   | --- | --- |
   | `SPREADSHEET_ID` | The ID between `/d/` and `/edit` in the Sheet URL |
   | `SHEET_NAME` | `Contactos` |
   | `WEBHOOK_SECRET` | A new random secret, at least 32 bytes |

   Generate a secret locally with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Store it in Script Properties and your ignored `.env.local`; do not commit it or put it in browser code.

5. Choose **Deploy → New deployment → Web app**:
   - **Execute as:** Me (the Sheet owner).
   - **Who has access:** Anyone. The webhook is server-to-server and has no Google sign-in session; the script checks the secret before accessing the spreadsheet. The Sheet itself can stay private.
6. Authorize access to your Sheet and deploy. Copy the URL ending in `/exec`, not `/dev`. If a Workspace policy prevents anonymous web apps, this approach requires an approved alternative such as the Sheets API with a service account.
7. For later code changes, update the existing deployment to a new version via **Deploy → Manage deployments**. Saving code alone does not update `/exec`.

## 2. Configure the Supabase database webhook

To reproduce the live setup, store the complete authenticated URL in Supabase Vault as `contact_sheets_webhook_url`, then apply [`webhook.sql`](./webhook.sql) once. Its insert-only trigger sends the event envelope shown below. The live migrations are named `enable_contact_webhook_network` and `contact_submissions_to_google_sheets`.

Alternatively, use the dashboard configuration below instead of the SQL trigger. Do not enable both, since they would send duplicate requests.

In the Supabase project used by the deployed website, create a Database Webhook:

| Setting | Value |
| --- | --- |
| Name | `contact_submissions_to_sheets` |
| Schema/table | `public.contact_submissions` |
| Event | `INSERT` only |
| Type/method | HTTP request / `POST` |
| URL | Your deployed `/exec` URL with `?token=YOUR_SECRET` appended |
| Header | `Content-Type: application/json` |
| Timeout | `30000` milliseconds |

The secret is a URL-encoded `token` query parameter because Apps Script's request object exposes query parameters, not arbitrary request headers. Treat the complete webhook URL as a credential. Do not put it in the public website, screenshots, or source control.

Supabase sends the event envelope automatically:

```json
{
  "type": "INSERT",
  "schema": "public",
  "table": "contact_submissions",
  "record": {
    "id": "617fa3e7-59c7-411f-9783-2a18d2fc70b4",
    "created_at": "2026-10-05T12:30:00Z",
    "name": "Example contact",
    "email": "example@example.com",
    "phone": "+54 9 11 0123-4567",
    "use_case": "Nómada"
  }
}
```

Enable the webhook before replaying older submissions so new contacts are covered during backfill. This is an insert-only mirror: changing “contacted” in the website admin does not update Sheets.

## 3. Verify and backfill

Add these server-only values to `web/.env.local` (which Git ignores):

```dotenv
CONTACT_SHEETS_WEBHOOK_URL=https://script.google.com/macros/s/DEPLOYMENT_ID/exec
CONTACT_SHEETS_WEBHOOK_SECRET=YOUR_SECRET
```

The replay command also uses the existing `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. Keep the latter private. These two Sheets variables are needed by the local replay command, not by the deployed website.

From `web/`:

```bash
# Read and count contacts without sending anything to Google.
npm run sheets:sync -- --dry-run

# Verify one saved contact; run twice to confirm duplicate prevention.
npm run sheets:sync -- --id SUBMISSION_UUID

# Copy all saved contacts, including any missed webhook deliveries.
npm run sheets:sync

# Optional: only submissions created since this UTC timestamp.
npm run sheets:sync -- --since 2026-10-05T00:00:00Z
```

The replay command follows Google Content Service redirects, requires a JSON acknowledgement for the same submission ID, and stops on the first error. Fix the issue and rerun; already written IDs are skipped. It reads at most 100 contacts per database query and logs counts rather than personal details or credentials.

For the final live check, submit a clearly labeled test contact through the website. Confirm it appears in both the website admin and the Sheet with matching fields, then remove the test row in both places. Sending a replay alone verifies Google delivery, not the database webhook.

## Failure handling

Database webhooks are asynchronous. A failed Google request does not discard the saved Supabase contact. **This implementation does not schedule automatic retries.** Recover missed rows by rerunning `npm run sheets:sync`; this can also be run on a schedule by a separately configured job if needed.

Apps Script Content Service responses return JSON and do not provide application-controlled HTTP status codes. A `200` response alone does not prove delivery. A successful response includes `ok: true`, the contact ID, and `result: "inserted"` or `"duplicate"`. Rejections return `ok: false` with a code such as `unauthorized`, `invalid_event`, `busy`, `incompatible_headers`, or `write_failed`.

Check **Apps Script → Executions** and the Supabase webhook response body for failures. If headers are incompatible, use an empty dedicated `Contactos` tab instead of changing an unrelated table. If the script or Sheet is deleted, quotas are exhausted, or the secret changes, fix the configuration and replay saved submissions. Deleting a row from Sheets makes it eligible to be re-added on the next full replay.

## Tests

```bash
npm run test:sheets
```

The 14 tests execute the actual Apps Script receiver in Node with doubles only for Google's hosted services. They cover authentication, event validation, duplicate deliveries, locking, literal text handling, and write failures. Sender tests cover acknowledgement handling, allowed endpoints, and dry-run/replay behavior. Live authorization, form delivery, matching Sheet fields, and duplicate prevention were verified on October 5, 2026; the labeled test contact was removed afterward.

References: [Supabase database webhooks](https://supabase.com/docs/guides/database/webhooks), [Google Apps Script web apps](https://developers.google.com/apps-script/guides/web), [Google Content Service redirects](https://developers.google.com/apps-script/guides/content).
