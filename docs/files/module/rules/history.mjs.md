---
file: module/rules/history.mjs
sha: 56ff369bb31f70d7
runs: pure (layer rules)
---
# module/rules/history.mjs

Whether the War must remember its past, and what is kept of a Unit at each Tick.

## Does

Nothing is recorded unless an ability on the board asks for it, also one of a defeated Unit, since the Glass Game fires on her
defeat. Kept: pools with their maxima, the sheet's own parameter letters, whole effect instances, cooldowns, resources, modes. Not kept:
position, facing, budget, contract, so a rewind moves nobody.

## Holds

- `historyWanted(board)`, `snapshotUnit(unit, globalTurn)`, `diffSnapshots(prev, next)`, `applyPatch(base, patch)`.

## Connects

None.
