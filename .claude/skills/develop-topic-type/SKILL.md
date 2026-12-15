---
name: develop-topic-type
description: >-
  Interim authoring skill for presentation-generator topic types. The topic type is
  given in advance — never inferred. Elicits the topic type's must-haves and
  nice-to-haves, runs one real presentation-generator deck cycle with that topic type
  fixed, then writes the topic module file (topics/<id>/module.md) that the main
  presentation-generator skill later loads by inference. Use when the user wants to
  develop, author, or bootstrap a new topic type or topic module for
  presentation-generator.
disable-model-invocation: true
---

# Develop Topic Type (interim)

**Interim means temporary.** This skill exists only while topic types are being
developed. It authors a topic module by running one real deck cycle under a topic type
the user provides upfront. Once the emitted module exists, the main
`presentation-generator` skill takes over: it infers the topic type from the module's
`match` rule and asks the module's must-have questions on every run. Retire or fold
this skill into the main skill's README once the topic types are in `production`.

**This skill never infers the topic type.** That is the whole difference from the main
skill. If the user has not provided a topic type, stop and ask — do not guess it from
the notebook, the template columns, or the references. A guessed type produces a
module that matches nothing reliably.

## Relationship to the main skill

```mermaid
flowchart TD
    Provided[Topic type provided by user] --> Elicit[Elicit must-haves / nice-to-haves]
    Elicit --> Cycle[One deck cycle via presentation-generator, topic fixed]
    Cycle --> Emit[Emit topics/<id>/module.md]
    Emit --> Main[Future main-skill runs infer the type and load the module]
```

This skill does not build decks itself. It drives one cycle of
[`../presentation-generator/SKILL.md`](../presentation-generator/SKILL.md) with the
topic type fixed, captures what the cycle actually needed, and writes that down as a
module. The main skill's prerequisites (`gws`, notebook, datascience checkout for
`impact-slide-creator`) apply unchanged — read them there, do not duplicate them here.

## Hard rules

- **The topic type is provided, never inferred.** No match scanning, no core-only
  fallback, no ambiguity stop — the user names the type before anything is read.
- **One topic type per run.** If a cycle reveals the provided type is really two
  types, stop, report the split, and let the user decide. Do not emit a merged module.
- **A module never selects template slides.** Template slides come only from the
  matched agenda row's flags — agenda mirror or PM Ops DB — or the manual `agenda-*`
  answers when there is no match (main skill step 4). Record the flag values a cycle
  saw as observations in the build log; never encode them as module requirements.
- **Nice-to-have never silently becomes required.** Every elicited item is classified
  must-have or nice-to-have in front of the user. Nice-to-haves may inform a deck; they
  may not gate one.
- **Never duplicate the core questions.** The module's grill-me set is only what is
  specific to this type, beyond `core-01`…`core-07` in the main skill.
- **Leave `status: building`.** Promotion to `production` happens later, once the
  compromise ledger is stable across real topics. This skill never promotes its own
  output.

## Prerequisites

- The sibling main skill exists at
  [`../presentation-generator/SKILL.md`](../presentation-generator/SKILL.md), including
  its module contract [`../presentation-generator/topics/_interface.md`](../presentation-generator/topics/_interface.md).
  If it is missing, stop and tell the user to pull this repo.
- **Pagaya vocabulary grounding — wire to `pl-research-brain`.** Locate a
  `pl-research-brain` checkout (default: the sibling checkout in the General Ops
  workspace) and read the relevant slice of
  `pl-research-brain/raw/pagaya-terms-glossary.md` for the provided topic type (e.g.
  SO = Swap-Out, SI = Swap-In) before elicitation. Use the glossary's terms exactly in
  the emitted module, and flag any term the type needs that the glossary does not
  define instead of defining it yourself. If no checkout is found, continue without it
  and record that in the cycle build log: grounding is a check, not a gate.
- A real topic instance with a **Python notebook** for the generation cycle (the main
  skill requires one; there is no cycle without executed cells). An elicitation-only
  run with no notebook may emit a draft, but it must be labelled unvalidated — see
  Step 3.

Copy this checklist and track progress:

```
- [ ] 1. Topic type provided + confirmed (never inferred)      -> gate 1
- [ ] 2. Elicit must-haves / nice-to-haves, user approves split -> gate 2
- [ ] 3. Run one generation cycle with the topic type fixed    -> gate 3
- [ ] 4. Emit topics/<id>/module.md + compromises.md           -> gate 4
- [ ] 5. Report dispositions, paths, and open gaps
```

**Every step ends at a gate.** A gate that fails stops this skill: report what failed
and what is needed. Do not emit a module from a failed cycle and hope a later pass
absorbs it.

---

### Step 1 — Confirm the provided topic type

The user provides, in their own words: the topic type label and the one real topic
instance that will carry the cycle. Ask in AskQuestion for anything missing — never
fill it in by inference from the notebook.

| Field | What it is for |
|---|---|
| Topic type | The provided type, verbatim. This is the input this whole skill runs on |
| `id` slug | Folder name under `topics/`, lowercase with hyphens. Propose one from the label; the user confirms it |
| Topic instance | The concrete forum topic the cycle will build a deck for |
| Notebook | Path to the `.ipynb` for the cycle (required for a validated module) |

Then check for collisions before eliciting anything:

- `../presentation-generator/topics/<id>/` already exists: stop and ask whether this
  run edits that module or starts a differently named type. Never overwrite silently.
- The provided type's `match` wording (elicited in step 2) overlaps an existing
  module's rule: flag it now, resolve it at gate 4 before anything is placed.

Read the `pl-research-brain` glossary slice for this type (Prerequisites) and list the
terms the module will use. Terms the glossary does not define go to the user as an
explicit open item, not as invented definitions in the module.

→ **Gate 1:** topic type, `id`, topic instance, and notebook are confirmed by the user,
not inferred by the agent.

### Step 2 — Elicit must-haves and nice-to-haves

Put the questions in AskQuestion, before the cycle builds anything. Group A items
become the module's identification rule; Group B items are candidates for required
content; Group C items are explicitly optional. Show the user a classified table —
every item marked **must-have** or **nice-to-have** — and let them correct the split.

**Group A — identification (must-have by definition)**

| ID | Question |
|---|---|
| `elicit-a01` | What is the `match` rule, in prose, that identifies this type — narrow enough that no other module can fire on the same topic? |
| `elicit-a02` | What signals in a notebook or context confirm this type, and what rules it out? |
| `elicit-a03` | Where is the boundary against each adjacent topic type? |

**Group B — must-haves (blocking candidates)**

| ID | Question |
|---|---|
| `elicit-m01` | What supporting analysis does this type owe beyond the template slides the matched agenda flags select? For each item, what makes it sufficient? |
| `elicit-m02` | What must the notebook contain for that analysis to be buildable? |
| `elicit-m03` | Which type-specific questions must be answered before a deck of this type is worth building (beyond the main skill's core questions), and which of those are blocking? |
| `elicit-m04` | What extra verification checks does this type need beyond the main skill's checklist? |
| `elicit-m05` | Which compromises do you expect to need for this type (data gaps, approximations, scope cuts)? |

**Group C — nice-to-haves (never gating)**

| ID | Question |
|---|---|
| `elicit-n01` | What nice-to-have supporting analysis would strengthen a deck of this type when cost is low? |
| `elicit-n02` | What nice-to-have questions, references, or checks are worth capturing now for later promotion to must-have? |

**Then agree the split.** Present the classified table (item, must/nice, why) and get
the user's approval of the must-have set. Anything the user will not classify stays
out of the module. Term IDs from Groups A–C are elicitation IDs only — they are not
the module's question IDs. The module's grill-me IDs (`<id>-01` upward) are assigned
in step 4 from the questions the cycle proved necessary.

→ **Gate 2:** the user approves the must-have set and accepts the nice-to-have list as
optional.

### Step 3 — Run one generation cycle, topic fixed

Run the main skill's workflow on the confirmed topic instance, with these overrides:

- **Main step 2 (identify the topic and load its module) is replaced, not executed.**
  Do not scan `topics/*/module.md` and do not infer. The loaded module is a
  provisional module built from step 2: the provided type, the Group A `match` rule,
  and the must-have set as its required content and notebook expectations.
- **Main step 3 Group 2** asks the step-2 must-have questions (`elicit-m03` set), plus
  any nice-to-have question the user approved attempting this cycle. Core questions
  and opening questions run exactly as the main skill specifies.
- **Main step 5 (build approach)** decides whether nice-to-haves are attempted, on
  cost. A nice-to-have that would change the chosen approach is dropped for this cycle
  and logged as such — nice-to-haves never drive the approach.
- **Steps 1 and 4–8 run unchanged**, including every main-skill gate, the number
  trace, the thumbnail verification, and the build log in the chosen working folder.

Capture a cycle ledger while it runs (in the working folder, next to the build log):

| Field | Capture |
|---|---|
| Signals observed | What in the notebook/context confirmed the provided type; what argued against it |
| Agenda flag values seen | Observed only (matched mirror row, or manual `agenda-*` answers) — evidence for the build log, never a module rule |
| Item dispositions | Per must-have and nice-to-have: satisfied how / compromised (link the compromise) / dropped + reason |
| Questions proven needed | Which elicited questions actually changed the deck, and which were noise |
| Compromises agreed | Wording, rationale, approver — `run-only` unless the user states standing intent |
| Deviations | Everything the main verification listed, with reasons |

**Elicitation-only mode (no notebook):** if the user explicitly runs this skill
without a cycle, emit only a draft module in step 4, header-marked
`UNVALIDATED — no generation cycle run`, with the disposition table showing every
item as untested. Do not present it as a module the main skill can rely on.

→ **Gate 3:** the cycle completed — deck verified against the notebook index, build
log written, deviations listed. A failed main-skill gate means no validated module;
report and stop, or end the cycle early only with the user's explicit acceptance of a
draft carrying the gaps.

### Step 4 — Emit the topic module `.md`

After the cycle completes, write the module the main skill will load in future runs.
Use the skeleton in [references/module-template.md](references/module-template.md) and
the contract in
[`../presentation-generator/topics/_interface.md`](../presentation-generator/topics/_interface.md).
Write the draft to the working folder first; place it in the main skill only after
gate 4 approval.

- **Frontmatter:** `id` (confirmed slug), `label` (provided type), `status: building`,
  `match` — the Group A rule refined by the signals actually observed in the cycle,
  narrow enough that two modules cannot both fire. If it cannot be made narrow, say so
  at gate 4 instead of emitting an overlapping rule.
- **`## Scope`** — what the type covers and its boundary against adjacent types,
  corrected by anything the cycle taught.
- **## Identification signals`** — signals observed for and against the type (cycle
  ledger), in notebook/context terms a future run can check.
- **## Grill-me questions** — only the questions the cycle proved necessary, beyond
  core. IDs are `<id>-01` upward, stable and never reused. Blocking = a must-have
  without whose answer (or logged compromise) the build does not start.
- **## Required content** — the must-haves, each with what makes it sufficient.
  Follow with a clearly marked **Nice-to-have (optional)** subsection listing the
  nice-to-haves and their cycle dispositions. That subsection is information for
  future runs, not a requirement: it must never gate a build.
- **## Notebook expectations** — what the notebook must contain, from Group B as
  tested by the cycle.
- **## References** — topic-specific files to file under `topics/<id>/references/`,
  or `None`. Include a cycle artifact only if the user approves filing it.
- **## Extra verification checks** — checks this type needed beyond the core
  checklist, as proven by the cycle.

Also emit **`topics/<id>/compromises.md`** from the cycle ledger, in the entry shape
defined by `_interface.md`. Default every entry to `scope: run-only`. Use
`scope: default` only where the user explicitly approved the compromise as a standing
answer at gate 4 — and note that even a `default` entry is only *applied* without
asking once the module reaches `production`, which this skill does not grant.

→ **Gate 4:** the user approves the drafted `module.md` — match rule, must/nice split,
and compromise scopes — before it is placed at
`../presentation-generator/topics/<id>/module.md`. Never overwrite an existing module
without the step-1 collision decision.

### Step 5 — Report

Report: the emitted module path and compromises path, the deck URL and build-log path
from the cycle, the must-have/nice-to-have disposition table, every glossary term
flagged as undefined, and open gaps. Close with the lifecycle handoff: future runs of
the main skill now infer this type from the `match` rule and ask its must-haves;
promotion from `building` to `production` is a later, user-approved decision once the
ledger is stable.

## Known gaps

- **Untested end-to-end.** The first run of this skill is also its first validation.
  Treat the first emitted module as a draft under review, and record what had to be
  corrected here on the next run.
- **Inherits the main skill's known gaps** (unverified brand-template slide titles,
  agenda headers re-validated per run, title-based SO/risk variants). A cycle that
  hits one of those records it as a deviation; it does not silently work around it.
- **Glossary coverage.** `pl-research-brain` may not define every term a new type
  needs. Undefined terms stay flagged open items in the module until the user (or a
  glossary update) settles them — do not invent definitions to close the gap.
- **One cycle is one sample.** A module emitted from a single topic can overfit that
  topic's notebook. That is why the output is `status: building`: run real topics
  through it, append compromises, and only then promote.

## Using this skill

`/develop-topic-type` — then provide the topic type in advance and one real topic
instance with its notebook. The skill asks what the type must have and what would be
nice to have, runs the cycle with the type fixed, and hands back the module `.md` for
the main skill.
