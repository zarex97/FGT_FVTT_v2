---
file: module/rules/bonds.mjs
sha: a94ac45616630e09
runs: pure (layer rules)
---
# module/rules/bonds.mjs

What the board knows of an Item another Unit bound to its holder, such as Avalon inside a Master.

## Does

For each such Item it answers three things its rules ask: whether the holder is the binder's own Master, recorded when it was
bound; whether the binder is defeated or gone; and how far away they stand.

## Holds

- `annotateBonds(units)` : writes `unit.bonds` on each holder.
- `bondOf(holder, item, binder)` : `{contentId, unitId, own, defeated, distance}`.

## Connects

- import module/domain/geometry.mjs : the distance
