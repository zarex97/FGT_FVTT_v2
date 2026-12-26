---
file: module/rules/granted.mjs
sha: 167915af51313727
runs: pure (layer rules)
---
# module/rules/granted.mjs

The capabilities content may grant a Unit, by id, and how one asks for them.

## Does

A rule asks `hasGranted`, never for a Skill by name, so any source of the grant works: a class skill, an Essence, a copy. An id
outside `GRANTS` switches nothing on.

## Holds

- `GRANTS` : Riding's `doubleMove`, `ridingAttack`, `passengerSeat`; `noNormalAttack`, `normalAttacksOnly`, `noReactions`;
  `ignoresOccupancy` (pushes others away), `passesThroughUnits` (may not stop on them); and the ghost's `untouchable`,
  `sharesPanels`, `ignoresTerrain`, `ignoresBoundedFields`, `offBudget`, `selfOnlySkills`.
- `hasGranted(unit, id)`, `grantedAbility({...})` : one form for an ability from elsewhere; a copy carries no phases.

## Connects

None.
