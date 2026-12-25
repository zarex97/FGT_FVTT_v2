---
file: module/domain/enums.mjs
sha: 8d05c8c592b35651
runs: everywhere; pure (layer domain)
---
# module/domain/enums.mjs

Every closed list of words in the game: grades, parameters, Classes, elements, steps, phases, facings and so on.

## Does

It only declares frozen lists. Words that content may add to, such as attributes and terrain, are not here. `ELEMENTS`
is an exception by its own comment: open, and listed as the corpus uses it.

## Holds

- Ranks and stats: `GRADES` (rising), `GRADE_SET`, `PARAMETERS`, `PARAMETER_SET`, `COMPONENTS` (`str`, `mag`), `COMPONENT_SET`.
- Units: `SERVANT_CLASSES` (16; the first seven are `STANDARD_CLASSES`), `KNIGHT_CLASSES`, `CLASS_GROUPS`,
  `UNIT_GROUP_NAMES`, `UNIT_KINDS` (the Actor subtypes), `UNIT_KIND_SET`, `RELATIONS`, `CONTRACT_STATES`.
- Attacks: `ELEMENTS`, `DELIVERIES`, `COMBAT_STEPS`, `REACTIONS`, `LUCK_CHECKS`, `CONES`, `FACINGS`.
- Effects: `POLARITIES`, `VOLATILITIES`, `VALENCES`, `STACKING`.
- Time: `SCHEDULER_PHASES`, `PHASES` (`none` is Indoors, not day), `INFINITE`.
- Noble Phantasms: `NP_TAG_SCALE` (rising), `NP_TAG_ORDINAL`. `COPY_REASONS` : why an ability may not be copied.
- `asSet(values)` : a frozen Set.

## Connects

None.
