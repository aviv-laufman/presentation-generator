# presentation-generator

This repo serves as the workspace for developing the presentation generator tool, which should help data science team to create slides from leadership, directly from their working folders.

## Skills

Open this repo folder in Cursor or Claude Code — skills under `.claude/skills/` load
in both tools, and are run as `/name`. (Repo skills moved from `.cursor/skills/` to
`.claude/skills/` per the Pagaya convention in
[#pl-credit_dept, 2026-12-02](https://pagaya.slack.com/archives/C0AUQAR7EF2/p1796224073262839).)

| Skill | Path | Use |
|---|---|---|
| `presentation-generator` | [`.claude/skills/presentation-generator/`](.claude/skills/presentation-generator/) | Build a PL Asset Class forum deck from a Python notebook. The topic type is **inferred** from `topics/*/module.md` match rules; topic specifics plug in as modules under `topics/` |
| `develop-topic-type` (interim) | [`.claude/skills/develop-topic-type/`](.claude/skills/develop-topic-type/) | Author a new topic type. The type is **provided in advance** (never inferred); the skill elicits must-haves / nice-to-haves, runs one generation cycle with the type fixed, then emits the topic module `.md` the main skill later infers from |

## Grounding

Pagaya vocabulary is grounded in the `pl-research-brain` glossary
(`pl-research-brain/raw/pagaya-terms-glossary.md`, sibling checkout in the General
Ops workspace). Both skills read the relevant glossary slice before asking
topic-specific questions and flag undefined terms instead of inventing definitions.

## Agenda mirror sync (Apps Script)

The generator skill looks agenda items up in a researcher-facing mirror sheet
(`1Jxn2Og2FNj1n74AkegHlPM8j3Pll9Oi1ob-Cis989v4`, tabs `PL_POS` / `AUTO`) so generic
users need no PM Ops DB access. The mirror is kept current by the standalone Apps
Script project whose canonical source lives in
[`apps-script/agenda-mirror-sync/`](apps-script/agenda-mirror-sync/) (`Code.gs` +
`INSTALL.md` there; refreshed every 30 minutes by a time trigger under the named
owner who installed it).

## Provenance

`presentation-generator` is adapted from the copy on the `presentation-reviewer`
repo's `add-presentation-generator` branch (2026-12-08): standalone (no sibling
`reviewing-google-slides` dependency — its craft rules are copied into the skill's
`references/` as a rubric v10.4 snapshot), `.claude/skills/` layout, and wired to the
`pl-research-brain` glossary as above.
