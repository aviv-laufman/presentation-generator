# Template catalog

Which template slides a topic owes, and in what order. The canonical column sets are
copied from the Pagaya presentation-reviewer rubric v10.4 (`compliance_baseline.md`),
snapshot 2026-11-10.

Sources:

| Item | ID |
|---|---|
| Brand presentation template | `1wA4O7HuxvNpyztpjs0D95i-zjjiZTb8sTefxZ2vmVmI` |
| PM OPS DB | `1oQZu2lTz5gVkhRYmRrnelUyhXX182Eel52ju8DapQEE`, tabs `Agenda - PL+POS Pipeline` / `Agenda - Auto Pipeline` |
| Agenda mirror (preferred lookup) | `1Jxn2Og2FNj1n74AkegHlPM8j3Pll9Oi1ob-Cis989v4`, tabs `PL_POS` / `AUTO` |
| PM Charter | `1EpFg5mT4xR3nz5ZVIknFAbqq17PmlhZ7PeJRhRlbBgQ` |

---

## Selection comes only from the matched agenda row (or the manual fallback)

Step 4 of the skill first asks the user which agenda item they are presenting and
matches its official agenda title in the **agenda mirror** (`PL_POS` / `AUTO` tabs of
`1Jxn2Og2FNj1n74AkegHlPM8j3Pll9Oi1ob-Cis989v4`), or directly in the PM Ops DB agenda tab
when the user already has access. The matched row's flags decide the required template
slides. **Nothing else decides them.** Not the topic type, not the loaded topic module,
not whether the analysis is model-driven, not whether it is a swap-out. A module may
require extra *supporting analysis*; it may not add, remove, or reorder a template slide.

| Agenda flag (header name) | When `Yes` | Template slides |
|---|---|---|
| `is decision` | | Executive Summary, Impact by Channel, PRT Distribution — plus Supporting Analysis |
| `Risk Budget` | | Risk Budget Update **or** New to Risk Budget |
| `SO Punishment` | | Swap-Out Segment **or** Swap-Out Segment Revisit |
| `SI Segment` | | Swap-In Segment |
| title/topic is policy, channel or flow | | Launch Policy Overview |

**Confirm the headers at runtime.** Check the flag header *names* exist on the tab you
read before relying on them — a sheet gets columns inserted or renamed.

**Matched row:** use the mirror's precomputed `Required Template Slides` list verbatim.
The sync already resolved the either/or variants (and the policy role) from the official
title, so do not re-derive or re-ask them.

**No match / unreadable sheet:** ask the user the step-4 `agenda-*` questions —
decision (policy change in production?), risk budget (inferred first from Charter
slide 13's Risk Categorization scenarios), swap-out (first-time or revisit?), swap-in,
policy/channel/flow — derive the same table above, and record
`source: manual (unverified against agenda)` in the build log.

### The either/or variants

**Risk Budget Update or New to Risk Budget.** Decided by whether this risk is already
booked. A live item coming back for consumption against its allocation gets **Risk Budget
Update**. A risk being booked for the first time gets **New to Risk Budget**. The two are
not interchangeable: the first-booking template has no Utilized Risk Budget to Date and
no Risk Start Date, and states timings as months since deployment rather than `MM-YYYY`.
Using it where an update is owed is the same defect as omitting the table. On the
manual path, an official title containing “update/revisit” is the first-option guess for
Update; if the booked status contradicts the title, ask the user to settle it.

**Swap-Out Segment or Swap-Out Segment Revisit.** A first-time segment removal is
**Swap-Out Segment**; a live swap-out returning for a justified-or-unjustified verdict
is **Swap-Out Segment Revisit**. On a matched mirror row the sync has already made this
choice from the official title (update/revisit wording). On the manual path, offer the
title-derived variant first (question `agenda-03`) and let the user confirm; record the
answer and reason. Watch for returning items whose title carries no update/revisit
wording — that is the known failure mode of the title rule.

---

## Slide order within a topic

1. **Executive Summary** — first, for decision topics. Immediately after the section
   divider.
2. **Supporting analysis** — the methodology and the evidence. `Methodology and
   Limitations` comes first here, directly after the Executive Summary, wherever a
   methodology exists.
3. **All other required template slides** — Impact by Channel, PRT Distribution,
   Swap-Out Segment, Swap-In Segment, Risk Budget — at the **end of the topic**, after
   the supporting analysis. Within this block, SI and SO tables sit immediately after
   the general impact table.

**Every slide is a regular, visible slide.** Nothing is marked skipped. This is the
opposite of the convention in `leadership-decision-deck`, where everything after slide 1
is hidden — do not carry that habit over.

A non-decision topic has no Executive Summary requirement, so its supporting analysis
leads and the template slides still close it out.

---

## Creating the template slides from the Charter, per asset class

The Charter is the source of truth for where each required slide comes from. Its
template sections (verified against the live deck on 2026-12-15 — re-verify titles at
runtime; decks get edited) are:

| Charter section | Slides (by title role; `\| [Insert Topic]` suffix unless noted) |
|---|---|
| `Cross-Asset Templates` | `[Insert Channel Name] \| Launch Policy Overview`, `PRT Distribution`, `New to Risk Budget`, `Risk Budget Update`, `Supporting Analysis \| Topic` |
| `Auto Templates` | `Executive Summary`, `Swap-Out Segment`, `Swap-Out Segment Revisit`, `Swap-In Segment`, `Impact by Channel` |
| `PL Templates` | `Executive Summary`, `Swap-Out Segment`, `Swap-Out Segment Revisit`, `Swap-In Segment`, `Impact by Channel` |
| `POS Templates` | `Executive Summary`, `Swap-Out Segment`, `Swap-Out Segment Revisit`, `Swap-In Segment`, `Impact by Channel` |

Each asset section also carries a `<Asset> Decision/s \| MM/DD` slide (POS: the
tier/channel decision table). **Never use it** in a generated topic deck — it is the
post-decision record, not a presentation slide. Ignore the `Examples` section entirely.

To create a required slide: take the role from the selection above, find its title in
the item's asset section (or `Cross-Asset Templates` for Launch Policy Overview, PRT
Distribution, the risk-budget slides and Supporting Analysis), and match the slide with
that exact title in the same section of the working deck — never by slide number, never
another asset's version. If the working deck has no such slide, stop and report the gap
instead of fabricating one. Replace `[Insert Topic]` with the official agenda title
(or the confirmed working title) and `[Insert Channel Name]` with the channel.

---

## Canonical columns

Check the columns **present** against these lists, not just whether cells are filled. A
deleted column is a defect even when the remaining cells look complete.

### Risk Budget Update

| Column |
|---|
| Risk |
| Risk Tier |
| Volume At Risk per Month |
| Total Volume At Risk to Date |
| Expected Adjustment to IRR |
| Downside Risk IRR |
| Stress Impact to Prof. |
| Utilized Risk Budget to Date [$M] |
| Incremental Monthly Risk [$M/monthly] |
| Risk Start Date |
| Expected Next Risk Update Timing |
| Expected Risk End |

### Swap-Out Segment Revisit

| Column |
|---|
| Channel |
| Segment |
| Analysis Timing |
| # of Loans |
| # of MoBs |
| Segment IRR % Prediction |
| Segment Profitability % Prediction |
| Segment Profitability % Confidence Interval |
| Segment DPD60 MOB5 |
| Conclusion (Justified / Unjustified) |
| Next Revisit Timing |

PL decks also require **`New PEB Segment IRR% Prediction`**.

Three required rows under `Analysis Timing`: **Prior to Decision**, **Current**, **Diff**.
A Swap-Out Segment table without those three rows is a different artifact, not this one.

### Executive Summary impact table

Owned by `impact-slide-creator`, which holds the per-asset-class column sets. See
[executive-summary.md](executive-summary.md).

### Impact by Channel

Charter table for the asset class. PL is charter slide 39, titled
`Impact by Partner | {Topic}`: Partner, Flow Type, Pace Before (Monthly), Pace After
(Monthly), Incentive Tier, IRR % Before, IRR % After, New PEB IRR % Before, New PEB IRR
% After, DPD60 MOB5 Before, DPD60 MOB5 After, Profit % Before, Profit % After, Profit $
Before (Monthly), Profit $ After (Monthly), and a Total row.

Auto is charter slide 32 and POS slide 46, both titled `Impact by Channel | {Topic}`.
Auto drops the two New PEB IRR % columns; POS drops them and uses CGL Before and CGL
After in place of DPD60 MOB5.

The split is by channel so it can feed the Assumptions DB and the forecast, even when the
incentive tier is set at partner level. Color an Incentive Tier cell red when the current
tier is at risk.

### PRT Distribution

`Expected Changes to PRT Distribution`, required on every tier-2 and tier-3
recommendation **even when there is no change**. "No change" is the content of the
slide, not a reason to drop it.

---

## Resolving slides in the brand template

Slide object IDs in `1wA4O7HuxvNpyztpjs0D95i-zjjiZTb8sTefxZ2vmVmI` are **not recorded
here on purpose.** Resolve them at runtime by matching the slide title, and confirm the
match with the user before building on it. A hardcoded object ID goes stale silently the
first time someone reorders the template.

The charter Executive Summary slide IDs *are* recorded, in
[executive-summary.md](executive-summary.md), because `impact-slide-creator` already
depends on them.
