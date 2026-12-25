---
file: module/rules/stance.mjs
sha: 947df0209d65d358
runs: pure (layer rules)
---
# module/rules/stance.mjs

A stance: Achilles Mounted or Dismounted. Free to change, but only at certain moments.

## Does

Before he acts in his own Turn either may be declared. After that only the sheet's `transitions` move him, each at its window: he may
Dismount when a Combat Phase starts, never Mount. Outside his Turn he is put back to the forced state. A stored word the sheet does
not know reads as the default.

## Holds

- `stanceOf(unit)` : null for a Unit with none. `mayChangeStance(unit, to, {at, acted, isOwnTurn})` : `{ok, reason}`.
- `transitionsAt(unit, at)`, `mountedThisTurn(unit)` : also when he Dismounted since. `forcedStanceFor(unit, {isOwnTurn})`.
- `STANCE_WINDOWS` : `declare`, `combatPhaseStart`, `damageStep`, `turnEnd`.

## Connects

None.
