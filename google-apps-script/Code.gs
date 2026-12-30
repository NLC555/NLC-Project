/**
 * =============================================================================
 * NLC (Narayana Logistics & Construction) — Google Apps Script Secondary Backend
 * File: google-apps-script/Code.gs
 *
 * Purpose:
 *   Acts as a reliable secondary/backup backend connected to Next.js POST /api/quote
 *   via `QUOTE_ALERT_WEBHOOK_URL` (and optional `QUOTE_ALERT_WEBHOOK_SECRET`).
 *
 * Features:
 *   1. Saves every Logistics & Construction enquiry into separate formatted tabs
 *      (`Logistics_Enquiries` and `Construction_Enquiries`) in Google Sheets.
 *   2. Logs every incoming request & outcome in `Webhook_Audit_Log`.
 *   3. Deduplicates retries by `referenceCode` (idempotent).
 *   4. Protects against Google Sheets formula injection (=, +, -, @, \t, \r).
 *   5. Verifies optional shared secret from Script Properties (`WEBHOOK_SECRET`).
 *   6. Sends formatted HTML instant email alerts to `ALERT_EMAIL` (default:
 *      narayanalogistics555@gmail.com) via Gmail/MailApp.
 *   7. Exposes `doGet()` health check and `doPost()` ingestion endpoints.
 *   8. Includes `setupSheets()` helper to initialize/format tabs cleanly once.
 *
 * Script Properties (Project Settings -> Script Properties):
 *   - ALERT_EMAIL     (optional, defaults to "narayanalogistics555@gmail.com")
 *   - WEBHOOK_SECRET  (optional recommended shared secret matching QUOTE_ALERT_WEBHOOK_SECRET)
 *   - SPREADSHEET_ID  (optional if bound directly to a Google Sheet)
 * =============================================================================
 */

var DEFAULT_ALERT_EMAIL = "narayanalogistics555@gmail.com";

var SHEET_LOGISTICS = "Logistics_Enquiries";
var SHEET_CONSTRUCTION = "Construction_Enquiries";
var SHEET_AUDIT = "Webhook_Audit_Log";

var LOGISTICS_HEADERS = [
  "Timestamp (IST)",
  "Reference Code",
  "Supabase Enquiry ID",
  "Saved In Supabase",
  "Full Name",
  "Company",
  "Phone",
  "Email",
  "Pickup Location",
  "Drop Location",
  "Material Type",
  "Approx Weight",
  "Vehicle Type",
  "Preferred Date",
  "Notes",
  "Source Page",
  "Email Alert Sent",
  "Status",
];

var CONSTRUCTION_HEADERS = [
  "Timestamp (IST)",
  "Reference Code",
  "Supabase Enquiry ID",
  "Saved In Supabase",
  "Full Name",
  "Company",
  "Phone",
  "Email",
  "Project Type",
  "Site Location",
  "Preferred Date",
  "Scope / Notes",
  "Source Page",
  "Email Alert Sent",
  "Status",
];

var AUDIT_HEADERS = [
  "Timestamp (IST)",
  "Reference Code",
  "Division",
  "Outcome",
  "Details",
];

/**
 * Resolve spreadsheet: uses SPREADSHEET_ID Script Property if standalone,
 * otherwise uses the active sheet when bound to a Google Sheet.
 */
function getSpreadsheet_() {
  var props = PropertiesService.getScriptProperties();
  var sheetId = props.getProperty("SPREADSHEET_ID");
  if (sheetId && sheetId.trim()) {
    return SpreadsheetApp.openById(sheetId.trim());
  }
  return SpreadsheetApp.getActiveSpreadsheet();
}

/**
 * Prevent CSV / Google Sheets formula injection by prefixing risky leading characters.
 */
function safeCell_(value) {
  if (value === null || value === undefined) return "";
  var s = String(value).trim();
  if (!s) return "";
  if (/^[=+\-@\t\r]/.test(s)) {
    return "'" + s;
  }
  return s;
}

/**
 * HTML-escape strings for safe email templates.
 */
function escapeHtml_(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Format current time in IST (Asia/Kolkata).
 */
function nowIst_() {
  return Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd HH:mm:ss 'IST'");
}

/**
 * Create a tab with styled header row if missing.
 */
function ensureSheet_(ss, name, headers, headerBg) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    var hdr = sheet.getRange(1, 1, 1, headers.length);
    hdr.setFontWeight("bold");
    hdr.setFontColor("#FFFFFF");
    hdr.setBackground(headerBg || "#164875");
    sheet.setFrozenRows(1);
    for (var i = 1; i <= headers.length; i++) {
      sheet.autoResizeColumn(i);
    }
  }
  return sheet;
}

/**
 * Run manually once from the Apps Script editor to create & style all 3 tabs.
 */
function setupSheets() {
  var ss = getSpreadsheet_();
  ensureSheet_(ss, SHEET_LOGISTICS, LOGISTICS_HEADERS, "#164875");
  ensureSheet_(ss, SHEET_CONSTRUCTION, CONSTRUCTION_HEADERS, "#9A5E00");
  ensureSheet_(ss, SHEET_AUDIT, AUDIT_HEADERS, "#1A1D24");
  return { ok: true, message: "NLC sheets initialized successfully." };
}

/**
 * Append a row to the audit log tab (best effort, never throws).
 */
function logAudit_(ss, refCode, division, outcome, details) {
  try {
    var audit = ensureSheet_(ss, SHEET_AUDIT, AUDIT_HEADERS, "#1A1D24");
    audit.appendRow([
      nowIst_(),
      safeCell_(refCode),
      safeCell_(division),
      safeCell_(outcome),
      safeCell_(details),
    ]);
  } catch (err) {
    Logger.log("Audit log failed: " + err);
  }
}

/**
 * Check whether a reference code already exists in column B (idempotency guard).
 */
function isDuplicateReference_(sheet, referenceCode) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2 || !referenceCode) return false;
  var vals = sheet.getRange(2, 2, lastRow - 1, 1).getValues();
  for (var i = 0; i < vals.length; i++) {
    if (String(vals[i][0]).trim().toUpperCase() === referenceCode.toUpperCase()) {
      return true;
    }
  }
  return false;
}

/**
 * Constant-time string comparison to avoid timing leaks on shared secret check.
 */
function secretsMatch_(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (a.length !== b.length) return false;
  var diff = 0;
  for (var i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Send instant formatted HTML alert email to the NLC desk.
 */
function sendAlertEmail_(division, referenceCode, data, summaryText) {
  var props = PropertiesService.getScriptProperties();
  var recipient = props.getProperty("ALERT_EMAIL") || DEFAULT_ALERT_EMAIL;
  var isConstruction = division === "construction";
  var label = isConstruction ? "Construction Enquiry" : "Logistics Quote Request";
  var accent = isConstruction ? "#D8920A" : "#164875";

  var fields = isConstruction
    ? [
        ["Reference", referenceCode],
        ["Name", data.fullName],
        ["Company", data.companyName || "-"],
        ["Phone", data.phone],
        ["Email", data.email || "-"],
        ["Project Type", data.projectType || "-"],
        ["Site Location", data.location || "-"],
        ["Preferred Date", data.date || "-"],
        ["Scope / Notes", data.notes || "-"],
      ]
    : [
        ["Reference", referenceCode],
        ["Name", data.fullName],
        ["Company", data.companyName || "-"],
        ["Phone", data.phone],
        ["Email", data.email || "-"],
        ["Pickup", data.pickup || "-"],
        ["Drop", data.drop || "-"],
        ["Material", data.material || "-"],
        ["Weight", data.weight || "-"],
        ["Vehicle", data.vehicleType || "-"],
        ["Preferred Date", data.date || "-"],
        ["Notes", data.notes || "-"],
      ];

  var rowsHtml = fields
    .map(function (pair) {
      return (
        '<tr>' +
        '<td style="padding:8px 12px;border-bottom:1px solid #eee;font-weight:600;color:#444;width:34%;">' +
        escapeHtml_(pair[0]) +
        "</td>" +
        '<td style="padding:8px 12px;border-bottom:1px solid #eee;color:#111;">' +
        escapeHtml_(pair[1]) +
        "</td>" +
        "</tr>"
      );
    })
    .join("");

  var cleanPhone = String(data.phone || "").replace(/[^\d]/g, "");
  var waLink = cleanPhone
    ? "https://wa.me/" + (cleanPhone.length === 10 ? "91" + cleanPhone : cleanPhone)
    : "";

  var htmlBody =
    '<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e5e5e5;border-radius:10px;overflow:hidden;">' +
    '<div style="background:' + accent + ';color:#fff;padding:16px 20px;">' +
    '<p style="margin:0;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;opacity:0.85;">NLC — Secondary Backend Alert</p>' +
    '<h2 style="margin:4px 0 0;font-size:20px;">' + escapeHtml_(label) + " (" + escapeHtml_(referenceCode) + ")</h2>" +
    "</div>" +
    '<table style="width:100%;border-collapse:collapse;font-size:14px;">' +
    rowsHtml +
    "</table>" +
    '<div style="padding:16px 20px;background:#f8f8f8;">' +
    (waLink
      ? '<a href="' + waLink + '" style="display:inline-block;padding:10px 16px;background:#1B7F4B;color:#fff;text-decoration:none;border-radius:6px;font-weight:bold;font-size:13px;margin-right:8px;">Reply on WhatsApp</a>'
      : "") +
    (cleanPhone
      ? '<a href="tel:+' + (cleanPhone.length === 10 ? "91" + cleanPhone : cleanPhone) + '" style="display:inline-block;padding:10px 16px;background:#111;color:#fff;text-decoration:none;border-radius:6px;font-weight:bold;font-size:13px;">Call Customer</a>'
      : "") +
    "</div></div>";

  MailApp.sendEmail({
    to: recipient,
    subject: "[NLC] " + label + " — " + referenceCode,
    body: summaryText || (label + " (" + referenceCode + ") from " + (data.fullName || "") + " - " + (data.phone || "")),
    htmlBody: htmlBody,
    replyTo: data.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) ? data.email : undefined,
  });

  return true;
}

/**
 * Helper to return consistent JSON responses.
 */
function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

/**
 * Health check endpoint (GET).
 */
function doGet() {
  var ss = getSpreadsheet_();
  return jsonResponse_({
    ok: true,
    service: "NLC Google Apps Script Secondary Backend",
    spreadsheetName: ss ? ss.getName() : null,
    timestamp: nowIst_(),
  });
}

/**
 * Primary ingestion webhook called by Next.js POST /api/quote.
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
  } catch (lockErr) {
    return jsonResponse_({ ok: false, error: "Server busy, please retry." });
  }

  var ss;
  try {
    ss = getSpreadsheet_();
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ ok: false, error: "Empty request body." });
    }

    var body = JSON.parse(e.postData.contents);

    // Optional shared-secret check (recommended for production)
    var expectedSecret = PropertiesService.getScriptProperties().getProperty("WEBHOOK_SECRET");
    if (expectedSecret && expectedSecret.trim()) {
      var provided = body.secret || (e.parameter && e.parameter.secret) || "";
      if (!secretsMatch_(String(provided), expectedSecret.trim())) {
        logAudit_(ss, body.referenceCode || "", body.division || "", "REJECTED_AUTH", "Invalid or missing WEBHOOK_SECRET");
        return jsonResponse_({ ok: false, error: "Unauthorized." });
      }
    }

    var division = body.division === "construction" ? "construction" : "logistics";
    var referenceCode = String(body.referenceCode || "").trim().toUpperCase();
    var enquiryId = body.enquiryId ? String(body.enquiryId) : "";
    var persistedInSupabase = body.persistedInSupabase === true ? "YES" : "NO";
    var sourcePage = body.sourcePage || "";
    var data = body.payload || {};

    if (!data.fullName || !data.phone) {
      return jsonResponse_({ ok: false, error: "Missing required contact fields (fullName, phone)." });
    }

    var sheet =
      division === "construction"
        ? ensureSheet_(ss, SHEET_CONSTRUCTION, CONSTRUCTION_HEADERS, "#9A5E00")
        : ensureSheet_(ss, SHEET_LOGISTICS, LOGISTICS_HEADERS, "#164875");

    // Idempotency check
    if (isDuplicateReference_(sheet, referenceCode)) {
      logAudit_(ss, referenceCode, division, "DUPLICATE_SKIPPED", "Reference already exists in sheet");
      return jsonResponse_({ ok: true, duplicate: true, referenceCode: referenceCode });
    }

    var emailSent = false;
    try {
      emailSent = sendAlertEmail_(division, referenceCode, data, body.summaryText);
    } catch (mailErr) {
      emailSent = false;
      logAudit_(ss, referenceCode, division, "EMAIL_WARNING", String(mailErr));
    }

    if (division === "construction") {
      sheet.appendRow([
        nowIst_(),
        safeCell_(referenceCode),
        safeCell_(enquiryId),
        persistedInSupabase,
        safeCell_(data.fullName),
        safeCell_(data.companyName),
        safeCell_(data.phone),
        safeCell_(data.email),
        safeCell_(data.projectType),
        safeCell_(data.location),
        safeCell_(data.date),
        safeCell_(data.notes),
        safeCell_(sourcePage),
        emailSent ? "YES" : "NO",
        "New",
      ]);
    } else {
      sheet.appendRow([
        nowIst_(),
        safeCell_(referenceCode),
        safeCell_(enquiryId),
        persistedInSupabase,
        safeCell_(data.fullName),
        safeCell_(data.companyName),
        safeCell_(data.phone),
        safeCell_(data.email),
        safeCell_(data.pickup),
        safeCell_(data.drop),
        safeCell_(data.material),
        safeCell_(data.weight),
        safeCell_(data.vehicleType),
        safeCell_(data.date),
        safeCell_(data.notes),
        safeCell_(sourcePage),
        emailSent ? "YES" : "NO",
        "New",
      ]);
    }

    logAudit_(ss, referenceCode, division, "SAVED", "Supabase=" + persistedInSupabase + ", Email=" + (emailSent ? "YES" : "NO"));

    return jsonResponse_({
      ok: true,
      saved: true,
      duplicate: false,
      emailSent: emailSent,
      referenceCode: referenceCode,
      division: division,
    });
  } catch (err) {
    if (ss) {
      logAudit_(ss, "", "", "ERROR", String(err));
    }
    return jsonResponse_({ ok: false, error: "Internal script error." });
  } finally {
    lock.releaseLock();
  }
}
