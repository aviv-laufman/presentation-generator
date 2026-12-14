# Executive Summary slide

> Source: Pagaya presentation-reviewer rubric v10.4 (`portfolio_management.md` —
> Executive Summary Slide Template and Slide Title Format; `topic_types.md` — the
> decision impact-table bar). Snapshot 2026-11-10, rewritten as rules for the author.
> The `impact-slide-creator` section is this skill's own wiring.

The Executive Summary is the first slide of a decision topic, immediately after the
section divider. Not third, not after the supporting analysis — a decision topic that
reads bottom-up has failed before anyone reads a number.

---

## Template

**Left side — main content.**

```text
# Executive Summary | [Section Name]

**Bottom line:** [One-liner recommendation, <=70 chars]

**Background:**
- Why now / Roadmap: [why this is at the forum now and where it sits in the decision lineage]
- [Additional background point]

**Main Insights**
- [First insight]
- [Second insight]

**Operational Impact & Timeline:**
- [Operational mechanism end-to-end + portfolio impact, color-coded, e.g. [GREEN]-X% CGL[/GREEN]]
- [Rollout target date + horizon through capture of the majority of the business value]

**Recommendations for Next Steps:**
- Recommendation: [Primary recommendation with quantified impact]
- Alternative option: [Alternative recommendation with quantified impact]
```

**Right side — data visualization.** Include only if relevant data exists.

```text
## (Data Visualization)

**Title:** [Descriptive title for the table/graph]

**Description:** [Brief explanation of what the data shows and how it relates to the summary]

[Table or chart with column headers, row labels, and values]
```

## Non-negotiables

- `Bottom line:` opens the block, followed by a one-liner recommendation of **70
  characters or fewer**. Color the sentence (not the label) blue.
- `Recommendations for Next Steps` carries both a `Recommendation:` and an
  `Alternative option:` label, and the alternative genuinely differs from the
  recommendation.
- `Background` includes a `Why now / Roadmap` line.
- `Operational Impact & Timeline` is present: mechanism, color-coded portfolio impact,
  and a rollout target with a horizon through majority-value capture.
- The impact table below is mandatory alongside the slide. An unfilled cell is a defect,
  not a placeholder.
- The right-side visualization is the only optional element.

## Title format

`Executive Summary | [Section Name]`. If the section name opens with an asset-class
identifier (PL, Auto, POS) followed by `" | "`, drop the asset-class part and keep the
`|` separator.

---

## The impact table

Every element below is required, and an **unfilled cell is a defect**. A template that is
present and empty is the most common failure in these decks and the cheapest to avoid.

| Element | Bar |
|---|---|
| Estimate and difference | Quantified against the current state, not a raw metrics dump. Est/Diff structure, one number per claim |
| Downside scenario | Quantified, with its assumptions named. A bare `%` in a Downside column is not a downside scenario |
| Profitability, volume, salability | Profitability in %, volume as a range, salability metrics across the whole portfolio |
| Color coding | Quantified impacts marked by direction, green or red. A declared convention left unused is a defect |
| Alternative option | Differs from the recommendation |
| Execution owner | Named person, not a team placeholder |
| ETA | A date or dated horizon spanning through capture of the majority of the business value, not just go-live |
| Stakeholder alignment | Risk / Portfolio / Credit Strategy stated explicitly per recommendation |
| Target forum | Named (Exec PM, Risk Framework) |
| Next steps | Specific, owned, and non-empty |

**One number per claim.** The same recommendation quoted at three different impact
figures across three slides is the only defect here that can change a decision.

---

## Building it with `impact-slide-creator`

Do not hand-draw the impact table. The charter table for each asset class is already
implemented in the `datascience` skill
**`impact-slide-creator/SKILL.md`** (`.claude/skills/impact-slide-creator/` in current
datascience, `.cursor/skills/impact-slide-creator/` in older checkouts — wherever
`datascience` is cloned; locally `General Ops/datascience/`). It owns the column set, the diff arrows, the color
direction, and the derivation of Profitability. Read that SKILL.md before building; the
summary below is orientation, not a substitute.

### What it gives you

- **Template mode (preferred).** It duplicates the charter Executive Summary slide
  already in the target deck and rewrites the text, so padding, widths, borders, and
  fills are the template's own. From-scratch mode is a fallback with wider cell insets.
- **Asset-class column sets**, picked from `asset_class`:

  | Asset | Metric columns |
  |---|---|
  | AUTO | Monthly Pace$, IRR%, WAC, Risk \| MOB5DPD60, Profitability %/$, Downside Profitability %/$ |
  | PL | Monthly Pace$, IRR%, New PL PEB IRR %, WAC, Risk MOB5DPD60, Profitability %/$, Downside Profitability %/$ |
  | POS | Monthly Pace$, IRR%, WAC, Risk \| CGL, Profitability %/$, Downside Profitability %/$ |

  Funding and Commercial stay last and are auto-derived from the option diffs. A channel
  list spanning more than one asset class stops with an error — build one slide per
  asset class.
- **Charter template slides** in `1EpFg5mT4xR3nz5ZVIknFAbqq17PmlhZ7PeJRhRlbBgQ`:
  AUTO slide 28 (`g3f6f939947e_25_2059`), PL slide 35 (`g3f6f939947e_25_2039`),
  POS slide 42 (`g3f6f939947e_25_2031`).
- **Diff conventions** that match the filled charter example: one decimal on Est
  percentages, pace in $MM, a sign-based arrow before the magnitude (`⏶ 0.3%`, `⏷ $13`),
  no arrow on zero, `-` for an unchanged metric. Risk colors invert — up is red.

### The asset class

**PL** for this forum, unless the topic says otherwise. Never assume it: if the notebook
and the context have not stated it, ask. The builder stops when the spec has no
`asset_class`.

### Where its numbers come from

`compute_metrics.py` builds the **Current** row by volume-weighting the matched channels
from the One Source of Truth sheet `1sjfJo5Ahsg7SUw-pLteqlF0O-ZL9exnaodtlqC3Nd-c`, and
**derives** Profitability and Downside Profitability from the IRR, CoF, and Pace changes.
Profitability is never typed in. Two values are typed in, because they are not on the
sheet: **New PL PEB IRR %** (PL) and **CGL** (POS).

This means an Executive Summary table has **two traced sources**, and the trace table in
the build log records which one each number came from:

| Source | What comes from it |
|---|---|
| The notebook | Every option's input diffs — the pace, IRR, CoF, WAC, risk, and downside IRR changes the analysis produced. Plus `peb_irr` on PL. |
| One Source of Truth | The Current row, by volume-weighting the matched channels. Record the sheet, tab, and matched rows, plus the pace-updated date the skill reports. |

Derived cells (Profitability, Downside Profitability, Funding, Commercial) trace to the
inputs they were derived from, not to a cell of their own.

**If the notebook also carries a Current or Profitability figure, compare it against the
computed one and report any divergence to the user before building.** Do not silently
prefer either. A divergence is either a stale sheet or a notebook that scoped its
channels differently, and both are worth knowing before the deck exists.

### Confirm before building

`impact-slide-creator` requires the user to confirm the matched channel rows and the
computed Current values before the slide is built, and to confirm the auto-derived
Funding and Commercial flags. Keep that confirmation — it is where a wrong channel match
gets caught. Channel naming is not perfectly consistent, and `"<platform> affiliate"` is
genuinely ambiguous about whether CK is included.

### Prerequisite

It drives the `gws` CLI and must run **outside the Cursor sandbox**:
`source ~/.pagaya/user_settings.env && gws ...`. Its Python scripts are pure computation
and do no network calls.

### Related

For a **New to Risk Budget** slide, that repo has `risk-budget-slide-creator` instead.
Pass it `computed.json` so Expected Adjustment to IRR can be read from
`first_option.calc.irr_d`.
