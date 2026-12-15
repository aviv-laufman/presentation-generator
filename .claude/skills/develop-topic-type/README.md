# develop-topic-type (interim)

Interim authoring skill for `presentation-generator` topic types. It exists only
while topic types are being developed; once a type's module is in `production`, the
main skill handles that type on its own and this skill is needed only for the next
new type.

## How it differs from the main skill

| | `presentation-generator` | `develop-topic-type` (this skill) |
|---|---|---|
| Topic type | **Inferred** from `topics/*/module.md` match rules | **Provided in advance** by the user — never inferred |
| Asks about | The topic instance in hand | What the *type* must have, and what would be nice to have |
| Output | A verified deck + build log | A topic module `.md` (`topics/<id>/module.md`, `status: building`) that the main skill later loads by inference |

## Layout

| Path | Role |
|---|---|
| [SKILL.md](SKILL.md) | Elicit must-haves / nice-to-haves → run one fixed-type deck cycle via the main skill → emit the module |
| [references/module-template.md](references/module-template.md) | Skeleton for the emitted `module.md` and `compromises.md` starter |

The module contract itself lives in the main skill:
[`../presentation-generator/topics/_interface.md`](../presentation-generator/topics/_interface.md).
Pagaya terms are grounded in `pl-research-brain/raw/pagaya-terms-glossary.md`
(sibling checkout in the General Ops workspace); undefined terms are flagged to the
user, never invented here.

## Lifecycle

1. User provides a topic type + one real topic instance with a notebook.
2. This skill elicits the type's must-haves and nice-to-haves; the user approves the
   split (nice-to-haves never gate a build, and a module never selects template
   slides — those come only from the matched agenda row's flags, or the manual answers).
3. One `presentation-generator` cycle runs with the type fixed; dispositions,
   signals, and compromises are captured in a cycle ledger.
4. This skill emits `topics/<id>/module.md` at `status: building` for user approval.
5. Future main-skill runs infer the type from the emitted `match` rule and ask its
   must-haves. Promotion to `production` is a separate, later decision.
