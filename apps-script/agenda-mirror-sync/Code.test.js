const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

function load(globals = {}) {
  const source = fs.readFileSync(path.join(__dirname, "Code.gs"), "utf8");
  const context = vm.createContext({ console, ...globals });
  vm.runInContext(source, context);
  return context;
}

const S = load();

function deq(actual, expected) {
  assert.deepEqual(JSON.parse(JSON.stringify(actual)), expected);
}

function rec(overrides = {}) {
  return {
    ID: "1", Title: "Some Change", "Asset Class": "PL",
    "Forum Date": "2026-09-30", "is decision": "Yes",
    "Risk Budget": "No", "SO Punishment": "No", "SI Segment": "No",
    ...overrides,
  };
}

test("requiredSlides_: decision bundle, no optional slides", () => {
  deq(S.requiredSlides_({ title: "Pricing change", isDecision: true, riskBudget: false, soPunishment: false, siSegment: false }),
    ["Executive Summary", "Impact by Channel", "PRT Distribution", "Supporting Analysis"]);
});

test("requiredSlides_: title update/revisit selects the update variants", () => {
  deq(S.requiredSlides_({ title: "Risk Budget Update: X", isDecision: false, riskBudget: true, soPunishment: true, siSegment: true }),
    ["Risk Budget Update", "Swap-Out Segment Revisit", "Swap-In Segment"]);
  deq(S.requiredSlides_({ title: "SO Punishment Revisit for Y", isDecision: false, riskBudget: true, soPunishment: true, siSegment: false }),
    ["Risk Budget Update", "Swap-Out Segment Revisit"]);
});

test("requiredSlides_: first-time risk/SO get the standard slides, policy by title", () => {
  deq(S.requiredSlides_({ title: "Launch Policy Overview change", isDecision: false, riskBudget: true, soPunishment: true, siSegment: false }),
    ["Launch Policy Overview", "New to Risk Budget", "Swap-Out Segment"]);
});

test("isYes_ mirrors the python reader", () => {
  for (const v of ["Yes", "yes", "Y", "true", "TRUE", "1", 1, true]) assert.equal(S.isYes_(v), true, String(v));
  for (const v of ["No", "", "0", false, null]) assert.equal(S.isYes_(v), false, String(v));
});

test("formatDate_: Date, ISO string, excel serial, empty", () => {
  assert.equal(S.formatDate_(new Date(2026, 8, 30)), "2026-09-30");
  assert.equal(S.formatDate_("2026-09-30 00:00:00"), "2026-09-30");
  assert.equal(S.formatDate_(46295), "2026-09-30"); // excel serial for 2026-09-30 UTC
  assert.equal(S.formatDate_(""), "");
  assert.equal(S.formatDate_(null), "");
});

test("buildMirrorRows_: PL_POS filters asset class, AUTO defaults asset", () => {
  const records = [
    rec(),
    rec({ ID: "2", "Asset Class": "POS", Title: "POS item" }),
    rec({ ID: "3", "Asset Class": "AUTO", Title: "Wrong asset" }),
    rec({ ID: "4", Title: "" }),
  ];
  const pl = S.buildMirrorRows_(records, "PL_POS", "2026-12-15 06:00:00");
  assert.equal(pl.rows.length, 2);
  assert.equal(pl.skippedAsset, 1);
  assert.equal(pl.skippedTitle, 1);
  // Column order mirrors the source tabs: ID, Asset Class, Title, Forum Date,
  // flags..., Required Template Slides (index 8), Synced At.
  assert.equal(pl.rows[0][0], "1");
  assert.equal(pl.rows[0][2], "Some Change");
  assert.equal(pl.rows[0][8], "Executive Summary, Impact by Channel, PRT Distribution, Supporting Analysis");

  const auto = S.buildMirrorRows_([rec({ "Asset Class": "" })], "AUTO", "2026-12-15 06:00:00");
  assert.equal(auto.rows[0][1], "AUTO");
});

test("recordsFromValues_: header row 2, blank rows dropped", () => {
  const values = [
    ["view filter row"],
    ["ID", "Title", "Forum Date"],
    ["1", "A", "2026-09-30"],
    ["", "", ""],
    ["2", "B", "2026-10-07"],
  ];
  const parsed = S.recordsFromValues_(values);
  deq(parsed.headers, ["ID", "Title", "Forum Date"]);
  assert.equal(parsed.records.length, 2);
  assert.equal(parsed.records[1].Title, "B");
});

test("refresh schedule: every 30 minutes around the clock, manual entrypoints exist", () => {
  assert.equal(S.CONFIG.refreshIntervalMinutes, 30);
  assert.equal(S.CONFIG.refreshStartMinutes, undefined);
  assert.equal(typeof S.installRefreshTrigger, "function");
  assert.equal(typeof S.syncAgendaMirrorNow, "function");
  assert.equal(typeof S.syncAgendaMirror, "function");
});

test("validateHeaders_: missing header throws without writing", () => {
  assert.throws(
    () => S.validateHeaders_(["Title", "Forum Date"], "PL_POS"),
    /missing expected header/
  );
});
