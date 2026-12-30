# NLC Google Apps Script — Secondary Backend Setup

This script acts as an automatic **backup & instant email alert backend** alongside Supabase. Every time a customer submits a quote via `POST /api/quote`, Next.js saves it to Supabase **and** forwards a copy to Google Sheets + sends a formatted HTML alert email to `narayanalogistics555@gmail.com`.

## What It Creates Automatically
1. **`Logistics_Enquiries`** tab (steel-blue header, frozen row 1)
2. **`Construction_Enquiries`** tab (amber-gold header, frozen row 1)
3. **`Webhook_Audit_Log`** tab (tracks saves, duplicates, auth failures, email warnings)

## Deployment Steps (5 Minutes)

1. **Create a Google Sheet**
   - Go to [Google Sheets](https://sheets.new) and name it **`NLC Enquiries Backup`**.
2. **Open Apps Script**
   - Click **Extensions → Apps Script**.
   - Delete any boilerplate code and paste the full contents of **`Code.gs`**.
   - Save (`Ctrl + S`).
3. **Initialize the Tabs**
   - In the toolbar dropdown, select **`setupSheets`** and click **Run**.
   - Approve the Google permissions prompt (Sheets + Mail).
4. **Configure Script Properties (Recommended Security)**
   - Click **Project Settings (gear icon) → Script Properties → Add script property**:
     - `ALERT_EMAIL` = `narayanalogistics555@gmail.com` *(optional — already the default)*
     - `WEBHOOK_SECRET` = *(any long random password, e.g. 32 characters)*
5. **Deploy as a Web App**
   - Click **Deploy → New deployment**.
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone** *(the script protects `doPost` with your `WEBHOOK_SECRET`)*
   - Click **Deploy** and copy the **Web app URL** (`https://script.google.com/macros/s/.../exec`).
6. **Connect to Next.js (`.env.local`)**
   ```env
   QUOTE_ALERT_WEBHOOK_URL=https://script.google.com/macros/s/YOUR_DEPLOY_ID/exec
   QUOTE_ALERT_WEBHOOK_SECRET=your-same-webhook-secret
   ```
   Restart (or rebuild) the Next.js server.

## Quick Health Check
Open your deployed Web App URL in a browser. You should see:
```json
{
  "ok": true,
  "service": "NLC Google Apps Script Secondary Backend",
  "spreadsheetName": "NLC Enquiries Backup",
  "timestamp": "..."
}
```

## Security Built In
- Shared-secret verification using constant-time comparison (`WEBHOOK_SECRET`).
- Google Sheets formula-injection neutralization (prefixes leading `=`, `+`, `-`, `@`, tab, CR with `'`).
- LockService concurrency protection + `referenceCode` deduplication (no duplicate rows on retries).
- HTML-escaped email template (prevents HTML injection inside alert emails).
