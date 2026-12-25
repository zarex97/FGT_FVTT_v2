---
file: module/rules/auras.mjs
sha: 3a9151e62de9a204
runs: pure (layer rules)
---
# module/rules/auras.mjs

Auras: what a Unit receives from those around it.

## Does

An aura is no effect on the one it reaches, so it ends the moment they part. It is asked anew with each board, for all Units before
any is written, so no aura feeds another. An aura must pass its relations, its radius (nearest panel to nearest), the same level, any
wall between, and conditions on the one who receives. Of one kind only the highest counts; a group is won whole by the highest Rank.

## Holds

- `collectAuras(unit, board, index)` : the modifiers. The index only narrows whom to ask.
- `annotateAuras(units, board, index)` : writes each to the field its reader reads. `ROUTES` : those that are not `modifiers`.
- `auraMov(mov, m)` : a floor holds the cut and never raises. `outranks(a, b)` : an unreadable Rank counts as none.

## Connects

- import module/rules/aura-index.mjs : who may reach this panel
- import module/rules/relations.mjs, module/rules/untouchable.mjs, module/rules/bounded-fields.mjs : relation, ghosts, walls
- import module/domain/geometry.mjs, module/domain/rank.mjs : distance and Ranks
