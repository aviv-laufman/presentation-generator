# Build log template

One log per deck, written to `build-log.md` in the working folder chosen in step 1. It is short and
factual — the record of what the deck was built from and what was agreed, not a
narrative of the session.

Copy the structure below verbatim and fill it in as the build runs, not afterwards from
memory. The number trace in particular is unrecoverable once the deck exists.

---

```markdown
# Build log — <Topic>

- **Deck:** <title> — <https://docs.google.com/presentation/d/.../edit>
- **Built:** YYYY-MM-DD
- **Asset class:** PL | Auto | POS
- **Topic module:** <label> (`<id>`, status building|production) or "none matched"
- **Build approach:** <the approach approved in step 5, in one line>

## Inputs

| Input | Source | Notes |
|---|---|---|
| Notebook | `<original path>`, copied to `<working folder>/<file>.ipynb` | <n> cells, <n> with outputs, executed <date> |
| Notebook index | `<working folder>/notebook_index.json` | <n> traceable values |
| Business motivation | user | |
| Topic description | user | |
| Owner | user | |
| Decision asked | user | |
| Agenda row | agenda mirror `1Jxn2...` tab `PL_POS`/`AUTO` (or PM Ops DB tab), Agenda ID <id>, row <n> — or `manual (unverified against agenda)` | Official agenda title <verbatim>; flag headers confirmed: yes / manual `agenda-*` answers |
| One Source of Truth | sheet `1sjfJo...`, tab `Source of Truth - <ASSET>` | pace updated <date> by <who> |

## Decisions and compromises

| # | Question | Decision | Rationale | Scope | Approved by |
|---|---|---|---|---|---|
| 1 | `core-03` / `so-01` / none | | | default \| run-only | |

Entries with scope `default` were also appended to the module's `compromises.md`.

## Templates selected

| Agenda flag | Value | Template slides | Why |
|---|---|---|---|
| `is decision` | Yes/No | | |
| `Risk Budget` | Yes/No | | which of Risk Budget Update / New to Risk Budget, and why (mirror-resolved, or Charter-slide-13 inference + user answer) |
| `SO Punishment` | Yes/No | | which of Swap-Out Segment / Swap-Out Segment Revisit, and the basis (mirror-resolved, or asked on the manual path) |
| `SI Segment` | Yes/No | | |

Final slide order:

1. …

## Number trace

Every number on a slide, and where it came from.

| Slide | Element | Value | Source | Reference |
|---|---|---|---|---|
| 2 | Impact table, Option 1 IRR diff | +0.4% | notebook | cell `<id>`, output <n> |
| 2 | Impact table, Current pace | $385 | One Source of Truth | tab `Source of Truth - PL`, rows <…>, volume-weighted |
| 2 | Impact table, Option 1 Profitability | ⏶ 0.7%/$1.7 | derived | from IRR and CoF diffs above, by `compute_metrics.py` |

## Chart trace

The chart plan and where each chart's data came from, per [charts.md](charts.md).

| Chart | Slide | Question it answers | Data route | Script | Notebook cells | Reconciled values |
|---|---|---|---|---|---|---|
| `charts/3-segment-profit.png` | 3 | Is the swap-out segment loss-making against the rest? | reproduced \| printed table (compromise #<n>) | `charts.py` lines <a–b> | `<id>`, `<id>` | profit % per segment matches cell `<id>` |

Divergences found between the notebook and One Source of Truth, and what was done:

- …or "none".

## Verification

Result of the final pass, per [verification-checklist.md](verification-checklist.md).

| Check | Result |
|---|---|
| Required template slides present, visible, in order | |
| Numbers match the notebook index | |
| Branding and chart rules | |
| No template scaffolding left | |
| No canonical column deleted | |
| Agreed compromises honored | |
| Module's extra checks | |

## Deviations

Anything that does not meet the agreed requirements, with the reason. One line each.
Write "none" rather than omitting the section.

## Open items

What is left for the author or a future forum. One line each.
```
