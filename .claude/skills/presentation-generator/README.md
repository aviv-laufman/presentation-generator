# presentation-generator

Builds a Pagaya PL Asset Class forum deck from a Python notebook. The core workflow in
[SKILL.md](SKILL.md) is topic-agnostic; everything topic-specific plugs in as a module
under [topics/](topics/).

## Layout

| Path | Role |
|---|---|
| [SKILL.md](SKILL.md) | The generic workflow: inputs, grill-me, template selection, build, verification |
| [references/](references/) | Craft rules that apply to every deck — storytelling, charts, the Executive Summary template, branding, the template catalog, the verification checklist |
| [topics/_interface.md](topics/_interface.md) | The module contract |
| [topics/so/](topics/so/) | Swap-Out module (stub) |
| [scripts/index_notebook.py](scripts/index_notebook.py) | Turns the input notebook into the index every number is traced against |

The references were copied in, not linked. They are a snapshot of the Pagaya
presentation-reviewer rubric v10.4, rewritten as rules for the author rather than the
reviewer. Each file names its source at the top.

## Adding a topic module

New topic types are normally authored with the sibling interim skill
[`develop-topic-type`](../develop-topic-type/SKILL.md): the topic type is provided in
advance there, its must-haves and nice-to-haves are elicited, one deck cycle runs with
the type fixed, and the skill emits the `module.md` this skill later loads by
inference. The manual contract below is the same contract that skill writes against.

1. **Create the folder.** `topics/<id>/` with `module.md`, `compromises.md`, and an
   empty `references/`. Copy the headings from
   [topics/_interface.md](topics/_interface.md) — all seven, in order.
2. **Write the frontmatter.** `id`, `label`, `status: building`, and `match`, the rule in
   prose that identifies this topic. Make the rule narrow enough that two modules cannot
   both fire on the same topic.
3. **Write the grill-me questions.** Give each a stable ID `<id>-01` upward and mark it
   blocking or not. These are the questions the author must answer before a deck of this
   type is worth building. Do not duplicate the core questions in
   [SKILL.md](SKILL.md) step 3.
4. **Write the required content and notebook expectations.** Required content is the
   supporting analysis this topic owes beyond the template slides. Notebook expectations
   are what the notebook must contain for those to be buildable.
5. **Add references.** Topic-specific material goes in `topics/<id>/references/` and is
   read only while the module is active. Keep it out of the core `references/`.
6. **Add verification checks.** Anything this topic needs checked that the core
   checklist does not already cover.
7. **Leave `status: building`.** Run real topics through it. Every answer and compromise
   is approved by the user and appended to `compromises.md`.
8. **Promote to `production`** once the ledger is stable. From then on, `scope: default`
   entries are applied without asking and only new questions are put to the user.

Do not touch the core for a new module. A module that needs a core change is a sign the
rule belongs in the core, not in the module — raise it rather than forking the workflow.

**A module never selects template slides.** Those come only from the matched agenda row's flags (agenda mirror / PM Ops DB, or the manual `agenda-*` answers),
per [references/template-catalog.md](references/template-catalog.md). A module adds
supporting analysis and checks; it does not add, remove, or reorder a template slide.
