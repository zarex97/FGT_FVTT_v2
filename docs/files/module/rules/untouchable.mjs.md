---
file: module/rules/untouchable.mjs
sha: 451cff217f31db31
runs: pure (layer rules)
---
# module/rules/untouchable.mjs

Danzō's ghost: a Unit with Feigned Defeat that nothing but its own abilities reaches.

## Does

Every door that picks whom something reaches asks `untouchableBy`. It drops the Unit in silence: a reason on a card would tell
the table that she lives. The ghost may use what touches her alone, and Attacks, which reveal her.

## Holds

- `isUntouchable(unit)`, `untouchableBy(unit, sourceUnitId)`, `ghostMayUse(unit, spec)`, `touchesOnlyItself(spec)`.
- `FEIGNED_DEFEAT` : the effect's id. `feignsDefeat(effectIds)` : called by nothing.

## Connects

- import module/rules/granted.mjs : what the Unit was granted
