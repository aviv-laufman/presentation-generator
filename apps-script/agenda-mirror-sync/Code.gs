// Agenda mirror sync: PM Ops DB agenda tabs -> researcher-facing mirror sheet.
//
// One-way copy, refreshed every 30 minutes around the clock
// (Apps Script time trigger; see installRefreshTrigger).
// Reads the two agenda tabs in the PM Ops DB and rewrites the
// PL_POS / AUTO tabs of the mirror spreadsheet with only the columns the
// presentation-generator skill needs, plus a precomputed
// "Required Template Slides" column (Charter roles per item, same logic as
// ai-ops-manager asset-specific-forum-prep plan_roles).
//
// Install as a STANDALONE Apps Script project (script.google.com), signed in
// as a named owner who can read the PM Ops DB and edit the mirror sheet.
// Generic researchers only ever read the mirror sheet; they need no access
// to the PM Ops DB. See INSTALL.md in this folder.
//
// Canonical copy: presentation-generator repo, apps-script/agenda-mirror-sync/Code.gs
// (paste this file into the standalone project; see INSTALL.md in that folder).

var CONFIG = {
  sourceSpreadsheetId: "1oQZu2lTz5gVkhRYmRrnelUyhXX182Eel52ju8DapQEE",
  mirrorSpreadsheetId: "1Jxn2Og2FNj1n74AkegHlPM8j3Pll9Oi1ob-Cis989v4",
  // Named owner who installed the script. Failures go here alone.
  failureEmail: "aviv.laufman@pagaya.com",
  timeZone: "Asia/Jerusalem",
  // Time-trigger interval: sync runs every 30 minutes, 24 hours a day.
  refreshIntervalMinutes: 30,
  // Header row in the source tabs (row 1 is the Sheets view filter).
  sourceHeaderRow: 2,
  tabs: {
    PL_POS: {
      sourceSheetName: "Agenda - PL+POS Pipeline",
      mirrorSheetName: "PL_POS",
      assetValues: ["PL", "POS"],
    },
    AUTO: {
      sourceSheetName: "Agenda - Auto Pipeline",
      mirrorSheetName: "AUTO",
      assetValues: [],
    },
  },
};

// Column order mirrors the source agenda tabs left-to-right
// (ID, Asset Class, Title, Forum Date, is decision, Risk Budget,
// SO Punishment, SI Segment); computed columns are appended at the end.
var MIRROR_HEADERS = [
  "Agenda ID", "Asset Class", "Official Title", "Forum Date", "Is Decision",
  "Risk Budget", "SO Punishment", "SI Segment",
  "Required Template Slides", "Synced At",
];

var RUN_LOG_HEADERS = [
  "Timestamp (Asia/Jerusalem)", "Status", "PL_POS rows", "AUTO rows",
  "Source PL_POS rows read", "Source AUTO rows read", "Notes",
];

var REQUIRED_SOURCE_HEADERS = [
  "Title", "Forum Date", "is decision", "Risk Budget",
  "SO Punishment", "SI Segment",
];

var UPDATE_RE = /\b(update|revisit)\b/i;
var POLICY_RE = /\b(policy|channel|flow)\b/i;

// ---------------------------------------------------------------------------
// Pure helpers (unit-tested in Code.test.js under node)
// ---------------------------------------------------------------------------

function clean_(value) {
  if (value === null || value === undefined) return "";
  return String(value).trim();
}

function isYes_(value) {
  return ["yes", "y", "true", "1"].indexOf(clean_(value).toLowerCase()) !== -1;
}

function formatDate_(value) {
  if (value === null || value === undefined || value === "") return "";
  if (Object.prototype.toString.call(value) === "[object Date]") {
    if (isNaN(value.getTime())) return "";
    var p = function (n) { return (n < 10 ? "0" : "") + n; };
    return value.getFullYear() + "-" + p(value.getMonth() + 1) + "-" + p(value.getDate());
  }
  if (typeof value === "number" && isFinite(value)) {
    // Excel serial date (Sheets normally returns Date objects; be safe).
    var d = new Date(Date.UTC(1899, 11, 30) + Math.floor(value) * 86400000);
    return formatDateUtc_(d);
  }
  var text = clean_(value);
  var iso = text.match(/^(\d{4}-\d{2}-\d{2})/);
  if (iso) return iso[1];
  return text;
}

function formatDateUtc_(d) {
  var p = function (n) { return (n < 10 ? "0" : "") + n; };
  return d.getUTCFullYear() + "-" + p(d.getUTCMonth() + 1) + "-" + p(d.getUTCDate());
}

// Charter roles owed by one agenda item, in plan_roles order. The generator
// skill reorders these into presentation order when it builds a deck.
function requiredSlides_(item) {
  var roles = [];
  var title = item.title || "";
  var isUpdate = UPDATE_RE.test(title);
  if (POLICY_RE.test(title)) roles.push("Launch Policy Overview");
  if (item.isDecision) {
    roles.push("Executive Summary", "Impact by Channel", "PRT Distribution", "Supporting Analysis");
  }
  if (item.riskBudget) roles.push(isUpdate ? "Risk Budget Update" : "New to Risk Budget");
  if (item.soPunishment) roles.push(isUpdate ? "Swap-Out Segment Revisit" : "Swap-Out Segment");
  if (item.siSegment) roles.push("Swap-In Segment");
  return roles;
}

// values: full source tab values (header row at CONFIG.sourceHeaderRow).
// Returns { headers, records } with records as header->cell objects.
function recordsFromValues_(values) {
  var headerIdx = CONFIG.sourceHeaderRow - 1;
  var headers = (values[headerIdx] || []).map(clean_);
  var records = [];
  for (var r = headerIdx + 1; r < values.length; r++) {
    var row = values[r] || [];
    var rec = {};
    var any = false;
    for (var c = 0; c < headers.length; c++) {
      if (!headers[c]) continue;
      rec[headers[c]] = c < row.length ? row[c] : "";
      if (clean_(rec[headers[c]]) !== "") any = true;
    }
    if (any) records.push(rec);
  }
  return { headers: headers, records: records };
}

function validateHeaders_(headers, tabKey) {
  var missing = REQUIRED_SOURCE_HEADERS.filter(function (h) {
    return headers.indexOf(h) === -1;
  });
  if (missing.length) {
    throw new Error(
      "Source tab " + CONFIG.tabs[tabKey].sourceSheetName +
      " is missing expected header(s): " + missing.join(", ") +
      ". Headers moved — stopping without writing."
    );
  }
}

// Build mirror rows (arrays aligned with MIRROR_HEADERS) for one tab.
function buildMirrorRows_(records, tabKey, syncedAt) {
  var tab = CONFIG.tabs[tabKey];
  var rows = [];
  var skippedTitle = 0;
  var skippedAsset = 0;
  records.forEach(function (rec) {
    var title = clean_(rec["Title"]);
    if (!title) { skippedTitle++; return; }
    var asset = clean_(rec["Asset Class"]).toUpperCase();
    if (tab.assetValues.length) {
      if (tab.assetValues.indexOf(asset) === -1) { skippedAsset++; return; }
    } else if (!asset) {
      asset = "AUTO";
    }
    var item = {
      title: title,
      isDecision: isYes_(rec["is decision"]),
      riskBudget: isYes_(rec["Risk Budget"]),
      soPunishment: isYes_(rec["SO Punishment"]),
      siSegment: isYes_(rec["SI Segment"]),
    };
    rows.push([
      clean_(rec["ID"]),
      asset,
      title,
      formatDate_(rec["Forum Date"]),
      item.isDecision ? "Yes" : "No",
      item.riskBudget ? "Yes" : "No",
      item.soPunishment ? "Yes" : "No",
      item.siSegment ? "Yes" : "No",
      requiredSlides_(item).join(", "),
      syncedAt,
    ]);
  });
  return {
    rows: rows,
    read: records.length,
    skippedTitle: skippedTitle,
    skippedAsset: skippedAsset,
  };
}

// ---------------------------------------------------------------------------
// Sheets I/O (Apps Script only)
// ---------------------------------------------------------------------------

function nowTimestamp_() {
  return Utilities.formatDate(new Date(), CONFIG.timeZone, "yyyy-MM-dd HH:mm:ss");
}

function readSourceTab_(sourceSpreadsheet, tabKey) {
  var sheet = sourceSpreadsheet.getSheetByName(CONFIG.tabs[tabKey].sourceSheetName);
  if (!sheet) {
    throw new Error("Source tab not found: " + CONFIG.tabs[tabKey].sourceSheetName);
  }
  var values = sheet.getDataRange().getValues();
  var parsed = recordsFromValues_(values);
  validateHeaders_(parsed.headers, tabKey);
  return parsed;
}

function writeMirrorTab_(mirrorSpreadsheet, tabKey, rows) {
  var sheet = mirrorSpreadsheet.getSheetByName(CONFIG.tabs[tabKey].mirrorSheetName);
  if (!sheet) throw new Error("Mirror tab not found: " + CONFIG.tabs[tabKey].mirrorSheetName);
  var all = [MIRROR_HEADERS].concat(rows);
  sheet.getRange(1, 1, all.length, MIRROR_HEADERS.length).setValues(all);
  var lastRow = sheet.getLastRow();
  if (lastRow > all.length) {
    sheet.getRange(all.length + 1, 1, lastRow - all.length, MIRROR_HEADERS.length).clearContent();
  }
  sheet.setFrozenRows(1);
}

function appendRunLog_(mirrorSpreadsheet, row) {
  var sheet = mirrorSpreadsheet.getSheetByName("Run_Log");
  if (!sheet) return;
  sheet.appendRow(row);
}

function planSync_(sourceSpreadsheet, syncedAt) {
  var plan = {};
  Object.keys(CONFIG.tabs).forEach(function (tabKey) {
    var parsed = readSourceTab_(sourceSpreadsheet, tabKey);
    plan[tabKey] = buildMirrorRows_(parsed.records, tabKey, syncedAt);
  });
  return plan;
}

// Dry run: compute rows from the sources, log counts + samples, write nothing.
function previewAgendaMirrorSync() {
  var syncedAt = nowTimestamp_();
  var source = SpreadsheetApp.openById(CONFIG.sourceSpreadsheetId);
  var plan = planSync_(source, syncedAt);
  Object.keys(CONFIG.tabs).forEach(function (tabKey) {
    var p = plan[tabKey];
    Logger.log(
      tabKey + ": read=" + p.read + " mirrorRows=" + p.rows.length +
      " skippedTitle=" + p.skippedTitle + " skippedAsset=" + p.skippedAsset
    );
    Logger.log(tabKey + " sample: " + JSON.stringify(p.rows.slice(0, 3)));
  });
  return plan;
}

function syncAgendaMirror() {
  var syncedAt = nowTimestamp_();
  var mirror = null;
  try {
    var source = SpreadsheetApp.openById(CONFIG.sourceSpreadsheetId);
    mirror = SpreadsheetApp.openById(CONFIG.mirrorSpreadsheetId);
    var plan = planSync_(source, syncedAt);
    Object.keys(CONFIG.tabs).forEach(function (tabKey) {
      writeMirrorTab_(mirror, tabKey, plan[tabKey].rows);
    });
    appendRunLog_(mirror, [
      syncedAt, "OK", plan.PL_POS.rows.length, plan.AUTO.rows.length,
      plan.PL_POS.read, plan.AUTO.read, "",
    ]);
    Logger.log("Agenda mirror sync OK: " + JSON.stringify({
      PL_POS: plan.PL_POS.rows.length, AUTO: plan.AUTO.rows.length,
    }));
    return plan;
  } catch (e) {
    var message = e && e.message ? e.message : String(e);
    if (mirror) {
      try {
        appendRunLog_(mirror, [syncedAt, "ERROR", "", "", "", "", message.slice(0, 500)]);
      } catch (ignored) {}
    }
    MailApp.sendEmail(
      CONFIG.failureEmail,
      "[Agenda Mirror sync] FAILED " + syncedAt,
      "The agenda mirror sync failed.\n\nError: " + message +
      "\n\nStack: " + (e && e.stack ? e.stack : "(none)") +
      "\n\nThe mirror sheet was not updated by this run. Check the Run_Log tab and the script execution log."
    );
    throw e;
  }
}

// Manual editor run: same sync, anytime (also the function the
// 30-minute trigger calls).
function syncAgendaMirrorNow() {
  return syncAgendaMirror();
}

function installRefreshTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === "syncAgendaMirror") ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger("syncAgendaMirror")
    .timeBased().everyMinutes(CONFIG.refreshIntervalMinutes).create();
  Logger.log("Agenda mirror refresh trigger installed: every " +
    CONFIG.refreshIntervalMinutes + " minutes, around the clock.");
}

function uninstallRefreshTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === "syncAgendaMirror") ScriptApp.deleteTrigger(t);
  });
  Logger.log("Agenda mirror refresh trigger removed.");
}

// Deprecated daily-trigger names: delegate to the 30-minute refresh trigger so
// older Runbook steps / editor habits keep working.
function installDailyTrigger() {
  installRefreshTrigger();
}

function uninstallDailyTrigger() {
  uninstallRefreshTrigger();
}
