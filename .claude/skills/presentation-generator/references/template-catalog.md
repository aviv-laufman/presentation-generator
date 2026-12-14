# Template catalog

Which template slides a topic owes, and in what order. The canonical column sets are
copied from the Pagaya presentation-reviewer rubric v10.4 (`compliance_baseline.md`),
snapshot 2026-11-10.

Sources:

| Item | ID |
|---|---|
| Brand presentation template | `1wA4O7HuxvNpyztpjs0D95i-zjjiZTb8sTefxZ2vmVmI` |
| PM OPS DB | `1oQZu2lTz5gVkhRYmRrnelUyhXX182Eel52ju8DapQEE`, tab `Agenda - PL+POS Pipeline` |
| PM Charter | `1EpFg5mT4xR3nz5ZVIknFAbqq17PmlhZ7PeJRhRlbBgQ` |

---

## Selection comes only from columns K–N

The required template slides are decided by the four checkboxes on the topic's PM OPS DB
agenda row. **Nothing else decides them.** Not the topic type, not the loaded topic
module, not whether the analysis is model-driven, not whether it is a swap-out. A module
may require extra *supporting analysis*; it may not add, remove, or reorder a template
slide.

| Column | When `Yes` | Template slides |
|---|---|---|
| **K** | | Executive Summary, Impact by Channel, PRT Distribution — plus Supporting Analysis |
| **L** | | Risk Budget Update **or** New to Risk Budget |
| **M** | | Swap-Out Segment **or** Swap-Out Segment Revisit |
| **N** | | Swap-In Segment |

**Confirm the mapping at runtime.** Read the header row of the agenda tab and check that
columns K through N carry the meanings above before relying on them. A sheet gets
columns inserted. If the sheet cannot be read, ask the user for the four values directly
and record in the build log that the mapping was supplied by hand.

### The either/or columns

**L — Risk Budget Update or New to Risk Budget.** Decided by whether this risk is already
booked. A live item coming back for consumption against its allocation gets **Risk Budget
Update**. A risk being booked for the first time gets **New to Risk Budget**. The two are
not interchangeable: the first-booking template has no Utilized Risk Budget to Date and
no Risk Start Date, and states timings as months since deployment rather than `MM-YYYY`.
Using it where an update is owed is the same defect as omitting the table.

**M — Swap-Out Segment or Swap-Out Segment Revisit. This choice is TBD.** There is no
settled rule yet. **Always flag it to the user and ask**, every time column M is `Yes`,
and record the answer and the reason in the build log. The working distinction, pending a
rule: a first-time segment removal is **Swap-Out Segment**, and a live swap-out returning
for a justified-or-unjustified verdict is **Swap-Out Segment Revisit**. Do not treat that
as settled, and do not let it harden into a default without the user saying so.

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
