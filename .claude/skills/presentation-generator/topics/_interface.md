# Topic module interface

The core workflow in [../SKILL.md](../SKILL.md) is topic-agnostic. Everything that is
specific to a kind of forum topic lives in a module under `topics/<id>/`. The core never
names a topic: it scans `topics/*/module.md`, evaluates each module's `match` rule, and
loads the one that fires.

A module supplies four things and nothing else:

1. **Grill-me questions** — a fixed set, asked before anything is built.
2. **Required content** — the supporting analysis this topic owes, beyond the template
   slides that the matched agenda row's flags select.
3. **References** — topic-specific material, read only while the module is active.
4. **Agreed compromises** — the decision ledger, which turns into defaults once the
   module reaches production.

A module never selects template slides. Template slides come only from the matched
agenda row's flags (agenda mirror or PM Ops DB), or from the manual `agenda-*` answers
when there is no match, per [../references/template-catalog.md](../references/template-catalog.md).
A module may *require additional supporting analysis*, and it may add verification
checks, but it must not add, remove, or reorder a template slide.

## Folder shape

```text
topics/<id>/
├── module.md          # the contract below
├── compromises.md     # append-only decision ledger
└── references/        # topic-specific material (may be empty)
```

## `module.md` frontmatter

```yaml
---
id: so                       # folder name, lowercase, hyphens
label: Swap-Out              # shown to the user
status: building             # building | production
match: "SO Punishment = Yes" # the identification rule, in words
---
```

`status` drives how the core handles compromises:

| `status` | Grill-me behavior |
|---|---|
| `building` | Every answer and compromise is put to the user for approval, then appended to `compromises.md`. Nothing is assumed. |
| `production` | Ledger entries with `scope: default` are applied silently and reported. The user is asked only about what is new. |

`match` is prose, not code. The core reads it and decides whether the topic in hand
satisfies it, using the notebook and the context the user supplied. When more than one
module matches, the core stops and asks which one applies.

## `module.md` sections

Every module has these seven headings, in this order. A section with nothing to say says
"None" rather than being dropped — an empty heading is how the core knows the author
considered it.

| Section | Holds |
|---|---|
| `## Scope` | What this topic type covers, and the boundary against adjacent types. |
| `## Identification signals` | What in the notebook or context confirms the `match` rule, and what rules it out. |
| `## Grill-me questions` | The fixed set. One table row per question (see below). |
| `## Required content` | Supporting analysis this topic owes. Each item names what it is and what makes it sufficient. |
| `## Notebook expectations` | What the notebook must contain for this topic. The core stops if an expectation is unmet and no compromise covers it. |
| `## References` | Files under this module's `references/`, and what each is for. |
| `## Extra verification checks` | Checks added to the final verification pass, beyond the core checklist. |

### Grill-me question rows

Questions carry a stable ID so the ledger can refer to them after the wording changes.
IDs are `<module-id>-<nn>` and are never reused or renumbered.

| ID | Question | Why it matters | Blocking |
|---|---|---|---|
| `so-01` | … | … | yes / no |

**Blocking** means the build does not start without an answer or a logged compromise.

## `compromises.md`

Append-only. One entry per agreed compromise, newest last. Nothing is ever edited or
deleted — a superseded entry gets a later entry that says so.

```markdown
### <id> — <short name>
- **Question:** `so-03`  (or "core" / "none" when it did not come from a question)
- **Decision:** what was agreed
- **Rationale:** why it is acceptable
- **Date:** YYYY-MM-DD
- **Approver:** who approved it
- **Scope:** default | run-only
```

`scope: default` means the compromise is a standing answer and gets applied without
asking once the module is `production`. `scope: run-only` means it applied to that one
deck and must be re-agreed next time.

## Adding a module

See [../README.md](../README.md).
