---
file: module/domain/health.mjs
sha: 9144ad716dda1326
runs: everywhere; pure (layer domain)
---
# module/domain/health.mjs

Reads a Unit's Health in either shape it comes in, and derives a Servant's Max Health from END.

## Does

A document stores `health: {value, max}`; a snapshot stores the number alone and `healthMax` beside it. Rules read through
here, because `.value` on a snapshot is undefined and a `?? 0` then refused every Noble Phantasm. `health: null` means the
Unit cannot be damaged at all; it is not 0.

## Holds

- `currentHealth(unit, fallback)`, `maxHealth(unit, fallback)`, `isUndamageable(unit)`.
- `clampToMax(pool, delta)` : lowers a ceiling, and the value only when it would stand above it.
- `maxHealthFor(sheet, lookup, Rank)` : by END and granted steps; the sheet's `baseHealth` only when it has no END.
- `watermarkKey(fraction)` : `0.5` as `"50"`, because Foundry splits a stored key at its dot.

## Connects

None. The table reader and `Rank` are handed in.
