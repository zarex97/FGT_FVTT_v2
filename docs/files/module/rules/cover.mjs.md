---
file: module/rules/cover.mjs
sha: 78019d622d70114b
runs: pure (layer rules)
---
# module/rules/cover.mjs

Cover: a Servant takes an area Noble Phantasm for its Master, or shoves the Master out of it.

## Does

A guard may cover when it stands within 2 panels of the Master, inside the area, can act, and is not defeated. The +100% Total
Damage is divided among those that cover. A shove goes to the nearest free panel outside the area; a tie goes to the lowest `i`, then `j`.
All distances are from anchor panel to anchor panel.

## Holds

- `COVER_RANGE` : 2. `coveringServantsFor(master, board, areaPanels)`, `coverFactor(count)`.
- `shoveDestination(master, areaPanels, board)` : a panel, or null when there is none.
- `isCovering(unit, cover)` : is it in the record's `coveringIds`; such a Servant may not Evade.

## Connects

- import module/domain/geometry.mjs : distance and panel keys
- import module/rules/relations.mjs : who guards a Master
