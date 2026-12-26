---
file: module/rules/schedule-claim.mjs
sha: bfb68db596120625
runs: pure (layer rules)
---
# module/rules/schedule-claim.mjs

The name of a Turn's or Round's boundary, and whether some connection has claimed it already.

## Does

A GM with two tabs has two connections, and one alone may run a boundary. The key is made of Foundry's own round and turn,
which move before our work runs, never of `globalTurn`, which that work itself advances. Turn and Round have a token each.

## Holds

- `boundaryKey(kind, combat)` : `r3t1` or `r3`. `alreadyClaimed(claim, kind, key)`. `tokenField(kind)` : `turnToken`, `roundToken`.

## Connects

None.
