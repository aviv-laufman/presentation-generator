---
name: presentation-generator
description: >-
  Builds a Pagaya PL Asset Class forum deck from a Python notebook. Requires a
  notebook and will not generate a deck without one. Grills the author on the
  topic's fixed question set and agrees the acceptable compromises before
building, matches the item in the agenda mirror (manual questions when there is no
match), selects the required template slides from the agenda flags, proposes the most
cost-effective build approach for approval, then
  builds a Google Slides deck in the user's My Drive and verifies every number
  against a notebook cell. Topic-specific requirements plug in as modules under
  topics/. Use when the user asks to generate, build, or draft a forum
  presentation or decision deck from a notebook or analysis.
disable-model-invocation: true
---

# Presentation Generator

Turns a Python notebook plus the author's context into a PL Asset Class forum deck.

**The core is topic-agnostic.** Everything specific to a kind of topic — its questions,
its required analysis, its references, its agreed compromises — lives in a module under
[topics/](topics/). The core discovers modules, loads the one that matches, and never
names a topic itself. Do not add topic-specific content here.

**This skill does not review decks.** It builds one, and the craft rules it builds to were
copied into [references/](references/) rather than borrowed at runtime.

## Prerequisites

- **Standalone — no sibling skill required.** The craft rules this skill builds to were
  copied into [references/](references/) (a snapshot of the `presentation-reviewer`
  portfolio-management rubric v10.4, rewritten as rules for the author). Do not borrow
  them at runtime from `reviewing-google-slides` or any other repo skill.
- **Pagaya vocabulary grounding — wire to `pl-research-brain`.** Before grill-me
  (step 3), locate a `pl-research-brain` checkout (default: the sibling checkout in the
  General Ops workspace) and read the relevant slice of
  `pl-research-brain/raw/pagaya-terms-glossary.md` — e.g. SO = Swap-Out, SI = Swap-In.
  Use the glossary's terms exactly, and flag any term the topic needs that the glossary
  does not define instead of defining it yourself. If no checkout is found, continue
  without it and record that in the build log: grounding is a check, not a gate.
- A **Python notebook**. Without one, stop and ask. There is no other path to a deck.
- `gws` CLI authenticated, and run **outside the Cursor sandbox**:
  `source ~/.pagaya/user_settings.env && gws ...`. Check `gws auth status` first; a
  token that has expired fails with `invalid_grant` and needs a fresh login.
- A `datascience` checkout that includes PR #16306 (asset-class Executive Summary
  layouts), for `impact-slide-creator`. Locally it is `General Ops/datascience/`; on
  another machine, locate the clone and confirm `git log` contains that PR.
- `python3` for `scripts/index_notebook.py`. Standard library only.

## Sources

| Item | ID |
|---|---|
| Brand presentation template | `1wA4O7HuxvNpyztpjs0D95i-zjjiZTb8sTefxZ2vmVmI` |
| Heatmap style reference | Slide 10 of the brand template above. A mock; its values are not data |
| PEB heatmap code | `bbt/reporters/core/peb_reporter.py` in the datascience checkout: `PebIssuedReporter.plot` and `heatmap_plot` |
| Pagaya terms glossary | `pl-research-brain/raw/pagaya-terms-glossary.md` in the sibling `pl-research-brain` checkout (General Ops workspace) |
| PM OPS DB | `1oQZu2lTz5gVkhRYmRrnelUyhXX182Eel52ju8DapQEE`, tabs `Agenda - PL+POS Pipeline` / `Agenda - Auto Pipeline` (direct read only for users who already have access) |
| Agenda mirror (preferred lookup) | `1Jxn2Og2FNj1n74AkegHlPM8j3Pll9Oi1ob-Cis989v4`, tabs `PL_POS` / `AUTO` — read-only copy synced every 30 minutes from the PM Ops DB agenda tabs by [`apps-script/agenda-mirror-sync`](../../../apps-script/agenda-mirror-sync/) in this repo; generic users need no PM Ops DB permission |
| PM Charter | `1EpFg5mT4xR3nz5ZVIknFAbqq17PmlhZ7PeJRhRlbBgQ` |
| One Source of Truth | `1sjfJo5Ahsg7SUw-pLteqlF0O-ZL9exnaodtlqC3Nd-c` |
| PL & POS forum Slack | [C0956AP5J8Y](https://pagaya.slack.com/archives/C0956AP5J8Y) |

## Workflow

```mermaid
flowchart TD
    Inputs[1_Inputs] -->|no notebook| Stop[Stop_and_ask]
    Inputs --> Topic[2_Topic_and_module]
    Topic --> Grill[3_Grill_me]
    Grill --> Templates[4_Template_selection]
    Templates --> Approach[5_Build_approach]
    Approach --> Build[6_Build]
    Build --> Verify[7_Full_verification]
    Verify --> Log[8_Build_log]
```

Copy this checklist and track progress:

```
- [ ] 1. Inputs: notebook (required) + context          -> gate 1
- [ ] 2. Identify the topic, load its module            -> gate 2
- [ ] 3. Grill me: questions + agreed compromises       -> gate 3
- [ ] 4. Match the agenda item; select template slides from its flags -> gate 4
- [ ] 5. Propose the build approach, get approval       -> gate 5
- [ ] 6. Build the deck, tracing every number           -> gate 6
- [ ] 7. Full verification of the finished deck
- [ ] 8. Write the build log
```

**Every step ends at a gate** in [references/verification-checklist.md](references/verification-checklist.md).
A gate that fails stops the workflow: report what failed and what is needed. Do not work
around it, and do not carry a failure forward hoping a later step absorbs it.

Use the most capable model available for this work.

---

### Step 1 — Inputs

**The notebook is required.** If the user has not supplied a `.ipynb`, stop and ask for
one. Do not offer to build from a description, a spreadsheet, or a previous deck. The
notebook is what every number in the deck traces back to, and without it there is
nothing to verify against.

**Ask the opening questions before reading the notebook.** The author's intent is
captured first, so the notebook is read against it rather than the other way round. Do
not open, index, or summarize the notebook until these three are answered.

| ID | Question |
|---|---|
| `open-01` | What is the background and motivation for this meeting item? |
| `open-02` | Do you have a recommendation, and if so, what is it? |
| `open-03` | What are the alternatives? |

For `open-03`, list every alternative the user gives and let the user decide which ones
the deck carries. After the notebook is read, add any alternative the notebook supports
that the user did not mention, and put it to the user. Never drop or pick one silently.

**Ask where to keep the working files** — the notebook copy, its index, the decision log,
and the build log. Default to `presentation-<YYYY-MM-DD>-<topic>/` next to the notebook,
but only if the user can write there (`test -w`). Notebooks often sit in someone else's
folder; in that case propose `~/data/presentations/<YYYY-MM-DD>-<topic>/` instead. Call
the chosen folder `$W` below.

Copy the notebook (never move or edit the original), then index the copy:

```bash
mkdir -p "$W"
cp /path/to/analysis.ipynb "$W/"
python3 .claude/skills/presentation-generator/scripts/index_notebook.py \
    "$W/analysis.ipynb" \
    --out "$W/notebook_index.json"
```

The index lists every executed code cell, the numeric values its outputs carry, and which
cells produced tables. It exits non-zero when nothing was executed. **A value that is not
in the index did not come from the notebook** — that is the point of it.

Then collect the rest of the context, in one prompt:

| Field | What it is for |
|---|---|
| Business motivation | The why-now line in the Executive Summary. Starts from `open-01` |
| Official agenda title | The item's exact title in the PM Ops agenda. **Ask for it, and probe:** if the user gives a working title or paraphrase, ask them to confirm the exact wording with the PM Ops team / agenda owner — do not silently rewrite it. Record it verbatim and use it for the step-4 agenda match and for slide titles. If it cannot be obtained yet, record the working title marked *unverified* and resolve the match at step 4 |
| Topic description | The topic title and scope |
| Owner | The execution owner — a named person, never a team |
| Decision asked | What leadership is being asked to approve, reject, or choose. Starts from `open-02` |
| Asset class | PL, Auto, or POS. **Never assume PL**; it picks the template |

→ **Gate 1.**

### Step 2 — Identify the topic and load its module

Scan `topics/*/module.md`, read each module's `match` rule, and decide which one the
topic in hand satisfies, using the notebook and the context from step 1.

- **One match:** read that `module.md` in full, including its notebook expectations, and
  load its `references/`.
- **No match:** say so plainly, and offer a core-only build — the template slides and the
  craft rules, with no topic-specific questions or required analysis. Do not improvise a
  module.
- **More than one match:** stop and ask which applies. Overlapping rules are a defect in
  the modules; report it.

> The topic *type* is identified here from the module `match` rules. Confirming
> which **agenda item** the user is presenting happens in step 4, against the
> agenda mirror (or the PM Ops DB directly), using the official agenda title
> collected in step 1 — the confirmed agenda row is then the same row step 4
> reads its flags from, so the two steps agree by construction.

→ **Gate 2.**

### Step 3 — Grill me

Put the questions to the user before anything is built, in the groups below, in this
order. Before Group 2, check every topic-specific term the questions use against the
`pl-research-brain` glossary slice from Prerequisites, and flag undefined terms to the
user rather than defining them yourself.

**Every question is a single- or multiple-choice question in AskQuestion**, including
the opening questions in step 1. Offer the answer you can infer from the notebook or the
context as the first option. A question that has no candidate answer still goes through
AskQuestion, where the user can type an answer in "Other". Never ask a question as plain
chat text.

**Start with `open-04`.** Generate it only after `open-01` to `open-03` are answered and
the notebook has been read.

| ID | Question |
|---|---|
| `open-04` | What is the narrative of this topic? Propose one, built from `open-01` to `open-03` and the notebook, and flag every place where the notebook disagrees with the author's answers |

**Group 1 — core questions.** Generic, asked for every topic. The alternatives are
`open-03`, so there is no core question for them.

| ID | Question |
|---|---|
| `core-01` | What decision is being asked, in one sentence of 70 characters or fewer? |
| `core-03` | Who is the execution owner (a named person) and what is the ETA — through capture of the majority of the business value, not go-live? |
| `core-04` | What is the data cutoff, and which period does the analysis cover? |
| `core-05` | What is the downside scenario, and which assumptions is it built on? |
| `core-06` | Where does Risk / Portfolio / Credit Strategy alignment stand, and which forum does this go to? |
| `core-07` | What was approved before, and what returns to a future forum? |

**Group 2 — the module's fixed set.** Exactly the questions in its `## Grill-me
questions` table, by ID. Do not add to them, do not skip the non-blocking ones, and do
not rephrase a question into something easier to answer.

**Group 3 — charter guidelines and business motivation.** Check the topic against the
charter: the approval tier it implies, whether a risk-budget item is involved, and
whether the change is temporary or permanent. Then confirm the business motivation from
step 1 actually answers "why now".

**Then agree the compromises.** Before building, put the acceptable compromises to the
user explicitly — data gaps, approximations, scope cuts. A compromise that is noticed
during the build and absorbed quietly is the failure this step exists to prevent.

| Module `status` | Behavior |
|---|---|
| `building` | The user approves **every** answer and **every** compromise. Each one is logged in the build log and appended to the module's `compromises.md`. Assume nothing. |
| `production` | Ledger entries with `scope: default` are applied and **reported** to the user. Ask only about what is new. |

Entry shape and the `default` versus `run-only` distinction are in
[topics/_interface.md](topics/_interface.md).

→ **Gate 3.**

### Step 4 — Select the template slides

**First ask the user which agenda item they are presenting.** Probe for the official
agenda title (step 1: if they only have a working title, ask them to confirm the exact
wording with the PM Ops team). Then look the item up, in this order:

1. **Agenda mirror sheet** (preferred — generic users need no PM Ops DB permission):
   `1Jxn2Og2FNj1n74AkegHlPM8j3Pll9Oi1ob-Cis989v4`, tab `PL_POS` or `AUTO` by asset
   class. Match by official title (exact after trimming whitespace and case).
2. **PM Ops DB agenda tab directly** (`Agenda - PL+POS Pipeline` / `Agenda - Auto
   Pipeline`), only if this user already has read access. Match the same way, by
   header *name* — never by column position.

If more than one row matches (same title, different forum dates or assets), present
the candidates (Agenda ID, asset class, forum date) in AskQuestion and let the user
pick. Never pick silently.

**If a row matches:** bring what the tab says — report back the matched Agenda ID,
forum date, and flags before proceeding: `is decision`, `Risk Budget`,
`SO Punishment`, `SI Segment`, plus the mirror's precomputed
`Required Template Slides` list and any `Launch Policy Overview` role for a
policy/channel/flow title. On a matched row, use the mirror's required-slides list
verbatim: its variant choice (Update/Revisit vs. standard) is already resolved by the
sync from the official title. Do not re-ask those flags.

Confirm the flag header names exist on the tab you read (sheets get columns inserted
or renamed; the mirror sync stops loudly if its source headers move). If the headers
are missing or the row cannot be read, fall through to the manual path below.

**If nothing matches** (no candidate, the user rejects every candidate, the item is
not in the agenda yet, or no sheet can be read): ask the user directly, in AskQuestion,
offering any answer you can infer from the notebook, the title, or the Charter as the
first option:

| ID | Question |
|---|---|
| `agenda-01` | Is this a **decision**? Will it require a policy change in production / leadership approval at the forum? |
| `agenda-02` | Is this a **risk budget** item? First infer it from Charter slide 13, “Risk Budget \| Risk Categorization Guidelines” (`1EpFg5mT4xR3nz5ZVIknFAbqq17PmlhZ7PeJRhRlbBgQ`, slide `g3f67994b4a8_0_29`): classify the topic into a slide-13 scenario (pricing-change size band; segment swap-in by how well known the population is; new flow known/unknown; logic/servicing change). A scenario with downside penalty > 0% suggests Risk Budget = Yes; only 0% scenarios suggest No. Offer the inferred scenario + answer as the first option for the user to confirm or correct; if no scenario fits confidently, ask plainly |
| `agenda-03` | Is this a **swap-out** (`SO Punishment`)? If yes: first-time swap-out, or a revisit/update (the title contains “update/revisit”, or a live swap-out returning for a verdict)? |
| `agenda-04` | Is this a **swap-in** (`SI Segment`)? If yes: how well known is the incoming population (Charter slide 13: <12 months / 12–24 months / marginally known / unknown)? |
| `agenda-05` | Does the title/topic involve a **policy, channel or flow launch** requiring the Launch Policy Overview slide? |

Record the answers, any Charter-slide-13 inference and its basis, and
`source: manual (unverified against agenda)` in the build log. Tell the user to have
PM Ops register/confirm the official agenda title so future runs match automatically.

**Only the matched row's flags (or these manual answers) decide the template slides.**
Not the topic type, not the loaded module, not whether the analysis is model-driven or
a swap-out. A module may require extra supporting analysis; it may not add, remove, or
reorder a template slide.

| Agenda flag (header name) | Template slides when `Yes` |
|---|---|
| `is decision` | Executive Summary, Impact by Channel, PRT Distribution, plus Supporting Analysis |
| `Risk Budget` | Risk Budget Update **or** New to Risk Budget (variant rule in the catalog) |
| `SO Punishment` | Swap-Out Segment **or** Swap-Out Segment Revisit (variant rule in the catalog) |
| `SI Segment` | Swap-In Segment |
| title/topic is policy, channel or flow | Launch Policy Overview (Charter Cross-Asset slide) |

Slide order within the topic:

1. **Executive Summary** first, for decision topics, immediately after the divider
2. **Supporting analysis**, led by `Methodology and Limitations`
3. **Every other required template slide** at the end of the topic

Every slide is a regular, **visible** slide. Nothing is marked skipped — that is the
`leadership-decision-deck` convention and it does not apply here.

Full catalog, canonical columns, and the either/or rules:
[references/template-catalog.md](references/template-catalog.md).

→ **Gate 4.**

### Step 5 — Propose the build approach

Before building, propose the most cost-effective way to produce this particular deck and
**get the user's approval**. Compare at least three approaches on **cost**, **expected
number of iterations**, and **fidelity to the template**:

| Approach | Shape |
|---|---|
| Python first | Build charts and table data in the agent's own script in the working folder, then assemble the deck onto a template copy in one pass |
| Deck first | Copy the template, then fill and edit slide by slide |
| Hybrid | Generated tables via `impact-slide-creator`, charts as PNGs from the agent's script, narrative text edited in place |

Whichever approach is chosen, the charts are made by the agent per
[references/charts.md](references/charts.md), never in the author's notebook.

The right answer depends on how many charts the topic needs, how many template slides
the matched agenda flags selected, and how settled the content is. Recommend one, say why, and let
the user choose. Do not start building before they do.

→ **Gate 5.**

### Step 6 — Build

Copy the brand template to the user's **personal My Drive**, keep and order the required
slides, and remove the rest. Resolve template slide object IDs **at runtime by title
match** and confirm the match before building on it; a hardcoded ID goes stale the first
time someone reorders the template.

**Required template slides are created from the Charter, per asset class.** The Charter
(`1EpFg5mT4xR3nz5ZVIknFAbqq17PmlhZ7PeJRhRlbBgQ`) is the source of truth for which slide
each role comes from: locate it in the item's asset section (`Auto Templates`,
`PL Templates`, `POS Templates`), falling back to `Cross-Asset Templates` for Launch
Policy Overview, PRT Distribution, the risk-budget slides and Supporting Analysis, and
match by exact slide title role — never by slide number, and never the asset's
`Decision/s` slide. In the working deck, the matching slide is the one with that title
in the same asset section ([references/template-catalog.md](references/template-catalog.md)
lists the verified section/titles). If the working deck has no such slide, or the title
match is ambiguous, stop and report it — do not fabricate a slide or borrow another
asset's version. Fill `[Insert Topic]` / `[Insert Channel Name]` placeholders with the
official agenda title (or the confirmed working title, if unmatched) and channel.

**The Executive Summary impact table is built with `impact-slide-creator`**, not by hand.
That skill owns the per-asset-class column set, the diff arrows, the color direction, and
the derivation of Profitability. Read
the `impact-slide-creator` `SKILL.md` in the datascience checkout
(`.claude/skills/impact-slide-creator/` in current datascience, `.cursor/skills/impact-slide-creator/` in older checkouts)
and follow it. The wiring,
including where its numbers come from and how they are traced, is in
[references/executive-summary.md](references/executive-summary.md). Keep its confirmation
step: the user confirms the matched channel rows and the computed Current row before the
slide is built.

**Every chart is made by the agent**, per [references/charts.md](references/charts.md):

- The agent decides which analyses the deck needs.
- It reproduces the data with its own script, reconciled against the notebook's printed
  values, and falls back to the printed tables when it cannot.
- PEB heatmaps are redrawn with `PebIssuedReporter.plot` or `heatmap_plot`, styled to slide 10
  of the brand template. That slide's values are a mock and never go into a deck.
- Charts are saved as PNGs to the brand rules.

Build content to these, plus the module's own references:

| Reference | Governs |
|---|---|
| [references/storytelling.md](references/storytelling.md) | Narrative arc, why-now, lineage, titles, density, scoping, assumptions, mechanism |
| [references/data-presentation.md](references/data-presentation.md) | Color-coded impact, chart rules, precision, cross-slide consistency |
| [references/charts.md](references/charts.md) | Choosing the charts, reproducing their data, PEB heatmaps, PNG output, the chart trace |
| [references/executive-summary.md](references/executive-summary.md) | The summary slide, the impact table, and `impact-slide-creator` |
| [references/template-hygiene.md](references/template-hygiene.md) | No scaffolding left, no deleted columns, order, governance, typography |
| [references/branding.md](references/branding.md) | Poppins, the palette, logos |

**Trace every number as it is placed**, not afterwards. Record slide, element, value,
source, and reference — the notebook cell ID, or the sheet tab and matched rows, or the
inputs a derived value came from. The trace table is unrecoverable once the deck exists
and the session has moved on.

Set `isSkipped=false` on every slide.

→ **Gate 6.**

### Step 7 — Full verification

Fetch the finished deck back and check it against the inputs, the agreed requirements,
and the compromises. Verify against **what is actually in the deck**, not against the
build requests that were sent.

- Every required template slide is present, visible, and in the right order
- Every number matches the notebook index, or names its other traced source
- Branding and the chart rules hold
- No template scaffolding remains and no canonical column was deleted
- Every agreed compromise is honored
- The module's extra checks have been run

Also fetch a **thumbnail of each built slide and look at it**. The slide structure does
not reveal layout: a long title wraps behind the table and a wide value wraps inside its
cell, and neither shows up in the API response.

**List every deviation for the user**, with its reason. A deviation is reported, never
quietly accepted.

Full pass: [references/verification-checklist.md](references/verification-checklist.md).

### Step 8 — Build log

Write `$W/build-log.md` from
[references/build-log-template.md](references/build-log-template.md): inputs used,
decisions and compromises, templates selected and why, the number trace, the verification
result, deviations, and open items. Append any `scope: default` compromise to the
module's `compromises.md`.

Report the deck URL, the working folder, and the open items.

## Known gaps

- **The brand template's slide titles are unverified.** `gws` auth was expired when this
  skill was written, so the template catalog carries the slide names as given rather than
  as read from the deck. Resolve object IDs at runtime by title match, and tell the user
  if a title does not match.
- **Agenda flags are read by header name, at runtime.** Confirm the flag headers
  (`is decision`, `Risk Budget`, `SO Punishment`, `SI Segment`) exist on the mirror or
  PM Ops tab before relying on them; if they are missing or unreadable, step 4 falls
  back to the manual `agenda-*` questions and marks the source unverified.
- **Swap-out and risk-budget variants are resolved by title:** on a matched mirror row
  the sync already chose Update/Revisit vs. the standard slide from the official title;
  on the manual path the title-derived guess is offered first and the user confirms.
  This replaced the earlier “ask every time” rule for `SO Punishment`; flag it if a
  returning item's title carries no update/revisit wording.
- **Chart generation is untested.** Reproducing data needs the notebook's data sources
  and the datascience venv on the machine running the skill. Poppins must be installed
  for matplotlib, and `PebIssuedReporter` heatmaps may need restyling to match slide 10 and the
  chart rules. `heatmap_plot` fixes the colour scale at 0–14. Check all of these on the first run.
- **Slide 10 is unverified.** The skill was written from the description of the brand
  template; no run has read slide 10 yet, so its title and style are not confirmed.
- **Only the SO module exists, and it is an empty stub.** It matches on
  `SO Punishment = Yes` and supplies nothing else yet. Other topic types are added one at
  a time; do not pre-build them.
