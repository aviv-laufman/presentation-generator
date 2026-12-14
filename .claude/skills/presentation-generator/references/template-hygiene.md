# Template hygiene

> Source: Pagaya presentation-reviewer rubric v10.4 (`compliance_baseline.md` —
> structural presence, table integrity, template scaffolding, slide order).
> Snapshot 2026-11-10, rewritten as rules for the author. This is a copy, not a link.

These are presence-and-structure rules. They are mechanical: satisfied or not, with no
judgement involved. They are also the defects that reviewers catch most often, because
they survive straight from the template into the deck.

---

## Nothing from the template is left in

Every one of these is scaffolding that must be gone before the deck is shared:

- Bracketed instructions: `[insert bottom line]`, `[columns to not be changed or
  removed...]`, `Executive Summary | [Insert Topic]`
- `Benchmark: X%`
- `[ID will be provided...]`
- Empty owner and ETA fields where the template asks for them
- The unreplaced risk placeholder `🔴 / 🟡 / 🟢`
- Helper slides titled `Event Type Guidance` — template instruction, not deck content

**A whole unfilled template slide is the strongest signal of all.** An
`Executive Summary | Topic` slide still reading `[insert bottom line]` means the deck was
never finished.

---

## Columns are never deleted

Check the columns **present** against the canonical list for each template slide, not
just whether the cells are filled. A deleted column is a defect even when every remaining
cell looks complete.

The standing example is **`confidence interval`** on the Risk Budget table. It is
required by name and gets dropped because it is hard to fill.

The canonical column sets live in [template-catalog.md](template-catalog.md).

**Two confidence expressions are required, and they are different things:**

- the numeric **confidence interval** — a column on the Risk Budget table, and on the
  segment tables where applicable
- the qualitative **level of confidence** — a statement in the methodology

Neither substitutes for the other.

---

## Reconciliation

- The **Diff** column reconciles to post minus current. Every row.
- The **Downside** column reconciles against the charter's penalty lookup.
- A metric left unchanged reads `-`, not a blank and not a zero.

---

## Required fields

- **`Event Type` is populated.** Blank is a defect. The parallel `Type` column on the
  agenda row is filled too.
- **`Event Type` holds a recognized value** from the charter catalogue.
- **`Expected Changes to PRT Distribution`** appears on every tier-2 and tier-3
  recommendation, **even when there is no change**. "No change" is the content of that
  slide, not a reason to drop it.
- **A predefined end date** on every risk-budget item.

---

## Slide order

- The Executive Summary comes first in a decision topic, immediately after the divider.
- `Methodology and Limitations` sits immediately after the Executive Summary, wherever a
  methodology exists.
- SI and SO tables sit immediately after the general impact table.
- The remaining required template slides close out the topic.

The full ordering rule for this skill, including where supporting analysis sits, is in
[template-catalog.md](template-catalog.md).

---

## Governance

- **The declared tier is verified, never silently reclassified.** Say which scale is
  being applied when the decision hierarchy and the risk-budget model disagree — they
  share tier names on different thresholds.
- **The risk-budget tier is mechanical, on two legs.** When the legs disagree, the
  **higher** tier wins; the volume backstop promotes but never demotes.

| Tier | Monthly incremental risk | Volume backstop | Monitoring owed | Closure |
|---|---|---|---|---|
| Departmental Autonomy | < $0.1M | **AND** < $5M/mo | PEB once per quarter across all small items, aligned with Risk. Aggregated view in the Portfolio Performance Report | Automatic at the predefined end date, pending Risk's support |
| Leadership Notification | $0.1M – $0.5M | **OR** $5M – $25M/mo | Review performance against expectations after one quarter; extend only if data is insufficient. Updates to the asset forum for offline review | At the target end date, unless data is missing and an extension is required |
| Asset-Specific Forums | > $0.5M/mo | **OR** > $25M/mo | Deep dive comparing expected **and downside** assumptions to actual performance | **Formal retro report** before closure |

- **Scale the effort to the size.** Do not build a deep-dive, a retro comparison, or a
  forum discussion for a Departmental Autonomy item. The charter does not ask for it.

---

## Typography

Every run of text in the deck is **Poppins** — titles, subtitles, body copy, table cells,
callouts. Icon faces and monospace used deliberately for code are the only exemptions.

Titles are **one consistent size per slide role**: content slides one size, section
dividers another. A title never changes size or family partway through.

The mechanism behind most font drift is a retyped or pasted word carrying its source's
font, which splits the title into several text runs. After building, check that each
title is a single run in the intended family and size. A wrong font is invisible at
thumbnail scale — `Darker Grotesque 25pt` and `Poppins 26pt` look identical — so verify
it in the slide structure, not by eye.
