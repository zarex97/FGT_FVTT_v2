---
file: module/rules/aura-index.mjs
sha: ce4e5e976619e141
runs: pure (layer rules)
---
# module/rules/aura-index.mjs

Finds the auras that may reach a panel without asking every Unit.

## Does

The board is cut into squares of 4 by 4, and each aura is put into every square its reach touches, from its whole footprint. An aura
of the whole field, or one that also reaches a role, is always a candidate. Whom an aura concerns is decided in `auras.mjs`, not here.

## Holds

- `buildAuraIndex(board, previousVersion)` : `{version, buckets, unbounded, count}`.
- `candidatesAt(index, panels)` : `[{unit, aura}]`, for one panel or several. `BUCKET_SIZE`.

## Connects

- import module/domain/geometry.mjs : the distance
