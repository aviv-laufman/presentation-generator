# Verification checklist

Two kinds of check. **Step gates** run as the workflow advances and stop it from moving
on with a bad input. The **final pass** runs once on the finished deck.

A gate that fails stops the workflow. Report what failed and what is needed; do not
work around it and do not carry the failure forward hoping a later step fixes it.

---

## Step gates

### Gate 1 — Inputs

- [ ] A Python notebook was supplied. **Without one, stop and ask.** There is no path to
      a deck without a notebook.
- [ ] `open-01` to `open-03` were answered **before** the notebook was read.
- [ ] The user agreed the working folder, and the user can write to it.
- [ ] The notebook is copied into the working folder. The original was not moved or edited.
- [ ] `index_notebook.py` ran and `notebook_index.json` exists in the working folder.
- [ ] The notebook has executed outputs. A notebook of unrun cells has no numbers to
      trace to.
- [ ] Business motivation, topic description, owner, and decision asked are each filled
      or explicitly recorded as missing with the user's agreement.
- [ ] The asset class is known. Never assume PL.

### Gate 2 — Topic and module

- [ ] Exactly zero or one module matched. If several matched, the user chose.
- [ ] If a module matched, its `module.md` has been read, including its notebook
      expectations.
- [ ] Every blocking notebook expectation is met, or covered by a logged compromise.

### Gate 3 — Grill-me

- [ ] The user confirmed the `open-04` narrative, and every notebook-versus-author
      disagreement it flagged was resolved.
- [ ] The user decided which alternatives the deck carries. None was dropped silently.
- [ ] Every question was asked through AskQuestion with choice options.
- [ ] Every blocking question has an answer or a logged compromise.
- [ ] Compromises were approved by the user before the build, not assumed.
- [ ] In `building` mode, every answer and compromise is appended to the module's
      `compromises.md`.
- [ ] In `production` mode, the `default` entries that were applied were reported to the
      user rather than applied silently.

### Gate 4 — Template selection

- [ ] The flag header names were confirmed on the tab that was read (agenda mirror or
      PM Ops DB), or the manual `agenda-*` path was used and recorded as unverified.
- [ ] The selected slides follow only from the matched agenda row's flags (or the
      manual answers). No slide was added because of the topic type or the module.
- [ ] Where `SO Punishment` is `Yes`, the Swap-Out Segment versus Swap-Out Segment
      Revisit choice came from the matched mirror row, or was **asked** on the manual
      path — not assumed — and is recorded.
- [ ] Where `Risk Budget` is `Yes`, Risk Budget Update versus New to Risk Budget was
      decided on whether the risk is already booked (title-derived on the manual path,
      user-confirmed).
- [ ] The slide order matches [template-catalog.md](template-catalog.md).

### Gate 5 — Build approach

- [ ] At least three approaches were compared on cost, expected iterations, and fidelity
      to the template.
- [ ] The user approved one before anything was built.

### Gate 6 — Build

- [ ] Every number placed on a slide was recorded in the trace table as it was placed.
- [ ] The Executive Summary impact table was built with `impact-slide-creator`, and its
      matched channels and computed Current row were confirmed by the user.
- [ ] Any divergence between the notebook and One Source of Truth was reported before
      the slide was built.
- [ ] No slide is marked skipped.
- [ ] The chart plan was recorded before any chart was built, and each chart answers a
      question the narrative raises.
- [ ] Every chart was made by the agent, not taken from the notebook's figures.
- [ ] Every reproduced figure the notebook also printed was reconciled to it, and no
      chart was built on a mismatch.
- [ ] Every chart built from printed tables instead of reproduced data is logged as a
      compromise, with the reason.
- [ ] PEB heatmaps were redrawn with `PebIssuedReporter.plot` or `heatmap_plot`, styled
      to slide 10 of the brand template.
- [ ] No value from the slide 10 mock appears in the deck or the trace.
- [ ] Any heatmap value outside the fixed 0–14 colour scale is reported as a deviation.

---

## Final pass

Run on the finished deck, against the inputs, the agreed requirements, and the
compromises. Fetch the deck back and verify against what is actually there — not against
the build requests that were sent.

### Completeness and order

- [ ] Every template slide selected in step 4 is present.
- [ ] Every slide is **visible**. Nothing is marked skipped.
- [ ] The order matches [template-catalog.md](template-catalog.md): Executive Summary,
      then supporting analysis, then the remaining template slides at the end.
- [ ] `Methodology and Limitations` sits directly after the Executive Summary, where a
      methodology exists.
- [ ] SI and SO tables sit immediately after the general impact table.

### Numbers

- [ ] Every number in the deck appears in the trace table.
- [ ] Every notebook-sourced number matches `notebook_index.json`.
- [ ] Every sheet-sourced number names its tab and matched rows.
- [ ] Every derived number names the inputs it came from.
- [ ] The same quantity carries the same value everywhere it appears.
- [ ] Every Diff reconciles to post minus current.
- [ ] Decimals are one or two places.

### Content bars

- [ ] The Executive Summary follows the template and all its non-negotiables, per
      [executive-summary.md](executive-summary.md).
- [ ] No cell of the impact table is unfilled.
- [ ] The alternative option genuinely differs from the recommendation.
- [ ] The ETA spans through capture of the majority of the business value.
- [ ] The execution owner is a named person.
- [ ] Stakeholder alignment and target forum are stated.
- [ ] The narrative pass questions in [storytelling.md](storytelling.md) are answered by
      the deck as built, not only as planned.

### Hygiene

- [ ] No template scaffolding remains: no bracketed instructions, no `Benchmark: X%`, no
      `[ID will be provided...]`, no unreplaced `🔴 / 🟡 / 🟢`, no `Event Type Guidance`
      slide, no empty owner or ETA field.
- [ ] No canonical column was deleted — check the columns present against
      [template-catalog.md](template-catalog.md), including `confidence interval`.
- [ ] `Event Type` is populated and holds a recognized value.
- [ ] `Expected Changes to PRT Distribution` is present on a tier-2 or tier-3
      recommendation, even when nothing changed.

### Branding and charts

- [ ] Every text run is Poppins. Verify in the slide structure, not by eye — font drift
      is invisible at thumbnail scale.
- [ ] Titles are one size per slide role, and no title is split across runs in different
      fonts.
- [ ] Colors come from [branding.md](branding.md).
- [ ] Every chart satisfies the chart rules table in
      [data-presentation.md](data-presentation.md): Poppins labels, explicit units,
      legend outside the plot, distinct comparison colors, a visible baseline, and
      uncertainty shown where material.
- [ ] Labels are human-readable. No pipeline strings, raw field names, or snake_case.
- [ ] Partner names are canonical. Best Egg, not Marlette.
- [ ] No raw thresholds, model coefficients, or internal knob settings on a leadership
      slide.

### Render check

- [ ] Fetch a thumbnail of each built slide and look at it. The slide structure does not
      reveal layout: a long title wraps behind the table, and a wide value wraps inside
      its cell. Neither is visible in the API response.

### Agreements

- [ ] Every agreed compromise is honored.
- [ ] The module's extra verification checks have been run.

### Report

- [ ] Every deviation is listed for the user, with its reason. A deviation is reported,
      never quietly accepted.
