# Agenda mirror sync — PM Ops DB agenda tabs -> researcher-facing mirror

One-way copy, refreshed every 30 minutes around the clock. Reads
`Agenda - PL+POS Pipeline` and `Agenda - Auto
Pipeline` in the PM Ops DB and rewrites the `PL_POS` / `AUTO` tabs of the
mirror spreadsheet
`1Jxn2Og2FNj1n74AkegHlPM8j3Pll9Oi1ob-Cis989v4`
(Presentation Generator Agenda Mirror) with only the columns the
presentation-generator skill needs, plus a precomputed
`Required Template Slides` column.

Generic researchers read only the mirror sheet. They need no access to the
PM Ops DB, and the skill never reads the PM Ops DB for them. The script
runs as the named owner who installs it (see Permission boundary).

Canonical copy in git: this folder — `presentation-generator` repo,
`apps-script/agenda-mirror-sync/`. The live install is a standalone Apps
Script project owned by a named owner; paste `Code.gs` from here whenever
it changes (authored 2026-12-15 in the General Ops project
`2026-12-15-agenda-mirror-sync`).

## What it writes

Column order mirrors the source agenda tabs left-to-right; the two computed
columns are appended at the end.

| Mirror column | Source |
|---|---|
| Agenda ID | `ID` |
| Asset Class | `Asset Class` (AUTO tab defaults to `AUTO` when blank) |
| Official Title | `Title` (verbatim) |
| Forum Date | `Forum Date`, formatted `YYYY-MM-DD` |
| Is Decision | `is decision` |
| Risk Budget | `Risk Budget` |
| SO Punishment | `SO Punishment` |
| SI Segment | `SI Segment` |
| Required Template Slides | Computed (below), `, `-joined |
| Synced At | Run timestamp (Asia/Jerusalem) |

Source header row is row 2 (row 1 is the Sheets view filter). If any of
`Title`, `Forum Date`, `is decision`, `Risk Budget`, `SO Punishment`,
`SI Segment` is missing from the header row, the run stops without writing
and emails the failure address — headers moved, fix CONFIG in the same
change that lands the sheet change.

Rows with an empty Title are skipped. On `PL_POS`, rows whose
`Asset Class` is not `PL`/`POS` are skipped. All other dated and undated
rows are mirrored (the skill matches by title; forum-date filtering is the
skill's job, not the mirror's).

### Required Template Slides logic

Same roles/order as `asset-specific-forum-prep` `plan_roles`
(`generate_portfolio_forum.py`), most specific title phrases first:

1. `Launch Policy Overview` — title matches policy/channel/flow.
2. Decision (`is decision` = Yes) → `Executive Summary`, `Impact by Channel`,
   `PRT Distribution`, `Supporting Analysis`.
3. Risk Budget = Yes → `Risk Budget Update` if the title contains
   update/revisit, else `New to Risk Budget`.
4. SO Punishment = Yes → `Swap-Out Segment Revisit` if the title contains
   update/revisit, else `Swap-Out Segment`.
5. SI Segment = Yes → `Swap-In Segment`.

This column is the set of roles owed, in plan order. The generator skill
reorders them into presentation order and confirms the flags against the
source when the user has direct PM Ops access.

## Permission boundary

- The script owner is a **named person** with read access to the PM Ops DB
  and edit access to the mirror sheet. Never install under a generic/shared
  account: rotation silently kills the sync and nobody owns the failure.
- The mirror sheet is shared view-only with the intended research audience
  (PM Ops approves the column list and the audience before sharing is
  widened). No other agenda columns (notes, emails, internal fields) are
  copied — ever.
- If the script owner changes roles, transfer/reinstall the standalone
  project under the replacement named owner (10-minute manual step below)
  and update `CONFIG.failureEmail`.

## Install (manual — Apps Script API is not available to the gws login)

1. Create the mirror spreadsheet (or reuse the ID in `CONFIG`) with tabs
   `PL_POS`, `AUTO`, `README`, `Run_Log`. Headers are rewritten by the
   script on every run; the README tab is static text for readers.
2. Go to https://script.google.com signed in as the named owner. Do **not**
   use Extensions → Apps Script bound to either spreadsheet.
3. Create a **new standalone project** named `Agenda Mirror Sync`.
4. Replace `Code.gs` with this folder's `Code.gs`.
5. Project Settings: enable "Show appsscript.json"; replace the manifest
   with this folder's `appsscript.json`.
6. Check `CONFIG`: `sourceSpreadsheetId` (PM Ops DB),
   `mirrorSpreadsheetId`, `failureEmail` (the installer),
   `refreshIntervalMinutes` (30).
7. Run `previewAgendaMirrorSync`. Approve the authorization prompts
   (spreadsheets reads/writes, trigger install, mail on failure). Execution
   log must show per-tab `read=` / `mirrorRows=` counts and sample rows.
   Nothing is written by preview.
8. Run `syncAgendaMirror` once. Verify: mirror tabs filled, `Run_Log` has
   an `OK` line with counts, and spot-check 2–3 rows against the source
   (title verbatim, flags, required slides).
9. Run `installRefreshTrigger` (every 30 minutes, around the clock).
   Confirm one time-driven trigger for `syncAgendaMirror` under Triggers.
   (`installDailyTrigger` remains as a deprecated alias that installs the
   same 30-minute trigger and removes any earlier daily one.)
10. Share the mirror sheet view-only with the approved research audience.

## Updating the live install

Paste the updated `Code.gs` into the standalone project (only file that
changes day to day; update `appsscript.json` only if scopes changed).
Re-run `previewAgendaMirrorSync`, compare with the previous run's counts,
then `syncAgendaMirror` once and verify `Run_Log`.

## Local checks

```
node --test Code.test.js
```

## Manual / fallback operation

- Before a forum, run `syncAgendaMirrorNow` manually from the script editor
  if the mirror looks stale (refresh trigger failed, owner was away, …).
- If the trigger dies (owner access revoked), the failure email and the
  missing `Run_Log` line surface it the same morning. The generator
  skill's manual fallback questions cover any item the mirror lacks.
