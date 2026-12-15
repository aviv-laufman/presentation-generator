# Data presentation

> Source: Pagaya presentation-reviewer rubric v10.4 (`portfolio_management.md` —
> Color-Coded Portfolio Impact Metrics, and methodology sections VII, VIII, IX).
> Snapshot 2026-11-10, rewritten as rules for the author. This is a copy, not a link.
> The chart rules at the end are this skill's own addition.

---

## Color-coded portfolio impact

Every quantified portfolio impact in narrative text is color-coded by direction.

**Green = positive portfolio effect**

- a bad metric decreasing: `-2.5% CGL`, `-1.8% risk`, `-10% costs`
- a good metric increasing: `+15% volume`, `+1.5% IRR`, `+12% profitability`

**Red = negative portfolio effect**

- a bad metric increasing: `+3.2% CGL`, `+2.1% risk`, `+7% costs`
- a good metric decreasing: `-12% volume`, `-0.8% IRR`, `-5% profitability`

Apply it to credit metrics (CGL, CNL), returns (IRR, WAC), volume (loan volume, deal
count, application volume), profitability, risk exposure and risk premium, affordability
ratios (DTI, PTI), operational costs and efficiency, conversion metrics (approval,
activation, conversion rates), monetary amounts (`+$20M`, `-$5M`), basis points
(`+50 bps`), and percentage points (`+2.3pp approval rate`).

**Formatting.** Consistent notation (`+X%`, `-X%`, `+X million`, `-X basis points`).
Keep the highlighted span to two to five words. Only the metric name and value go inside
the color; the surrounding explanation stays uncolored.

In a draft or a spec, mark it `[GREEN]metric value[/GREEN]` and `[RED]metric value[/RED]`.
In the deck it is the text color.

> The proposed change would result in [GREEN]-2.5% CGL[/GREEN] while maintaining
> [GREEN]+15% volume[/GREEN] growth. However, we note a [RED]+3.2% risk[/RED] exposure
> that requires mitigation.

**This governs narrative text only.** It is not the rule for chart series colors — those
are below.

---

## Data quality and precision

**Complete final periods.** On a time-series chart, the last data point must represent a
complete period. If the last point is irregular or dips, either exclude it or label it as
a partial period.

**Numerical precision.** One or two decimal places. `3.8%`, not `3.847%`. Extra digits
assert a precision an estimate does not have.

**Units stated.** Every axis, column header, and standalone figure names its unit: `%`,
`$MM`, `bps`, `# of loans`. "Volume" with no unit is ambiguous between dollars and count.

---

## Consistency across the deck

Numbers that appear more than once must agree. The checks below are run as the deck is
built and again at the end.

**Systematic cross-reference.** For every slide: list all numeric values (counts,
volumes, percentages, rates, metrics); for each, search every other slide for the same
or a conceptually related entity, segment, or metric; compare. A recommendation quoted
at three different impact figures across three slides is the one class of defect that
can change a decision.

**Conceptual segment matching.** Treat overlapping or related segments as potentially the
same data. `$1,000-$2,000`, `less than $2,000`, and `loans between $1K-$2K` all get
cross-checked against each other. Only treat segments as different when they are clearly
non-overlapping. Apply this to every dimension: PRT Tier, Term, Channel, Affiliate, loan
amount.

**Text to visualization.** When text makes a numeric claim ("approximately 2,100 loans",
"$3.2 million volume"), check every chart, table, and heatmap in the deck that might show
related data — not only the nearby slides.

**Visualization to table.** When one slide carries both a chart and a table of the same
data, the numbers match exactly. The same applies across slides claiming to show the same
information.

**Time periods.** State the period, and keep it consistent. Watch `since <date>` and
`from <date> to <date>` phrasing across slides. Heatmaps being compared use the **same**
time period.

**Terminology.** One term per concept throughout: `PRT Tier` not also `PRT tier`, `36/60`
not also `36-month/60-month`. Same for metric and segment names.

**No cross-topic contradictions.** A recommendation, finding, or conclusion in one place
must not contradict one in another.

**Data source consistency.** The same source referenced on several slides shows the same
numbers.

**Reference links.** If a slide says "see slide 17", slide 17 actually contains that data
and the numbers match.

**Against the previous deck.** When a prior version exists, check the numbers against it
and explain any material change rather than letting it pass silently.

---

## Visualization quality and audience fit

**Legend placement.** Legends sit clear of the plotting area — never overlapping or
obscuring the data.

**Human-readable titles and labels.** Chart titles, axis titles, and tick labels are
written for a reader, not copied from the data pipeline. No raw dataset or program
strings as titles (`dfr_2025-10..2026-06`), no raw field names (`AS_OF`, `MOB3`), no raw
snake_case in tick labels. `sofi_ep` is written "SoFi EP".

**Canonical partner naming.** Use the name the business uses. **Marlette is Best Egg**,
everywhere: chart titles, axis labels, tables, body text.

**Chart color and fill discipline.** A before/after or other two-condition comparison
uses **two clearly distinct colors**. Do not mix several colors with hatching or
patterned fills where two flat colors read better.

**Shared base versus variant layers.** On an options or comparison slide where all
options share a base action and each adds its own layer, the layout visually separates
the shared base from the per-option layer. A box or header must not visually span content
it does not actually cover.

**Management-relevant detail only.** Keep raw threshold values (`THs: -0.0642, -0.0526`),
model coefficients, and internal knob settings off leadership slides. They belong in an
appendix or the speaker notes. This is about relevance, not legibility — a value can be
perfectly readable and still not belong in front of management.

**Executive-legible visuals.** Axis titles, tick labels, data labels, and legends are
large enough to read comfortably on a projected slide. Cramped chart fonts are a defect
even when the chart is correct.

**Clear graphs and tables.** Complex graphs get a verbal explanation. Labels say what
they mean (`$ based`).

---

## Chart rules for this skill

Every chart built for a deck satisfies all of these before it goes on a slide.

| Rule | Bar |
|---|---|
| Font | Poppins throughout the chart — title, axis titles, tick labels, data labels, legend. Readable at projection size. |
| Units | Explicit on every axis and data label. Never an unlabeled number. |
| Legend | Outside the plotting area. Never overlapping the data. |
| Comparison colors | Distinct colors for the conditions being compared. Flat fills, no hatching. |
| Baseline | Visible and labeled. A result shown with nothing to compare against is incomplete. |
| Uncertainty | Shown wherever it is material — confidence interval, error bar, or a stated sample size. Do not present a point estimate from a thin sample as though it were firm. |
| Period completeness | The last point of a time series is a complete period, or is labeled as partial. |
| Labels | Human-readable. No pipeline strings, raw field names, or snake_case. |

Charts use the Pagaya palette in [branding.md](branding.md). Green and red in a chart
carry the same meaning as in text — good and bad — so do not use them as arbitrary
series colors.
