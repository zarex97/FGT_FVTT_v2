---
file: module/rules/master-essence.mjs
sha: a2b18f6baabe0bf6
runs: pure (layer rules)
---
# module/rules/master-essence.mjs

How many Master Essences of each Rank a Faction may take, and why a draft is refused.

## Does

One A, two B, two C, two D, for each Faction; a custom War may set its own. A slot takes an Essence of its Rank or lower, so the
count is made from A downward.

## Holds

- `ESSENCE_RANKS`, `ESSENCE_LIMITS`, `limitsFor(warType, custom)`, `fitsLimits(ranks, limits)` : `{ok, rank}`.
- `essenceRefusals(containers, factions, {ranks, limits})` : a list with language keys.
- `grantsParameter(rank)` : A and B give the `+`.

## Connects

None.
