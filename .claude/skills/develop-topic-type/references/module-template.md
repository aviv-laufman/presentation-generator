# Topic module template

Skeleton for the `module.md` emitted by [../SKILL.md](../SKILL.md) step 4. The binding
contract is
[`../../presentation-generator/topics/_interface.md`](../../presentation-generator/topics/_interface.md)
— if this template and the contract ever disagree, the contract wins.

Fill every heading. A section with nothing to say says "None" rather than being
dropped. Replace the bracketed notes; do not ship them.

```markdown
---
id: <id>                       # folder name, lowercase, hyphens (confirmed in step 1)
label: <Provided topic type>   # shown to the user
status: building               # always building on emission; never promote here
match: "<prose rule>"          # Group A rule, refined by signals observed in the cycle
---

# <Label> topic module

> **Status: building.** Authored by the interim `develop-topic-type` skill from one
> generation cycle on <topic instance, date>. Every answer and compromise still needs
> user approval on each run until this module is promoted to `production`.

## Scope

[What this topic type covers, and the boundary against adjacent types.]

## Identification signals

[What in the notebook or context confirms the `match` rule, and what rules it out.
Use only signals actually observed or elicited; name the glossary terms relied on.]

## Grill-me questions

[Only questions specific to this type, beyond the main skill's core questions.
IDs are `<id>-01` upward, never reused or renumbered.]

| ID | Question | Why it matters | Blocking |
|---|---|---|---|
| `<id>-01` | … | … | yes / no |

## Required content

[Supporting analysis this type owes beyond the template slides the matched agenda flags select.
Each item names what it is and what makes it sufficient.]

### Nice-to-have (optional — never gating)

[List niceties considered during authoring and their cycle disposition
(satisfied / compromised / dropped + reason). This subsection must not be treated
as a requirement by the main skill.]

## Notebook expectations

[What the notebook must contain for this type. The main skill stops if an expectation
is unmet and no compromise covers it.]

## References

[Files under this module's `references/`, and what each is for — or "None".]

## Extra verification checks

[Checks added to the final verification pass, beyond the core checklist — or "None".]
```

## `compromises.md` starter

Emit next to `module.md`, one entry per compromise agreed during the cycle, newest
last, entries never edited or deleted (a superseded entry gets a later entry saying
so). Default `Scope: run-only`; `scope: default` only with explicit user approval at
gate 4.

```markdown
### <compromise-id> — <short name>
- **Question:** `<id>-nn`  (or "core" / "none" when it did not come from a question)
- **Decision:** what was agreed
- **Rationale:** why it is acceptable
- **Date:** YYYY-MM-DD
- **Approver:** who approved it
- **Scope:** run-only | default
```
