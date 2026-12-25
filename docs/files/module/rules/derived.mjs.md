---
file: module/rules/derived.mjs
sha: ffe8aa5b049c14cc
runs: pure (layer rules)
---
# module/rules/derived.mjs

Applies the changes that rules make to an actor's stats, each time the actor is prepared.

## Does

In order: Rank shifts, sums, factors (rounded down), words, floors, then clamps. A named Rank only raises. Each pool's current value is
cut to its maximum. `detect` is passed over, since `module/rules/identity.mjs` works it out when it is read. Foundry prepares data
in place, so `restoreModifiable` first puts the stored values back, or each preparation would add the change again.

## Holds

- `applyStatDeltas(system, statDeltas)` : `{changes, trace}`, by path. `writeDerived(system, result)` : writes them.
- `restoreModifiable(system, source)`, `MODIFIABLE_PATHS`, `NON_NEGATIVE`.

## Connects

- import module/domain/rank.mjs : steps and compares Ranks
