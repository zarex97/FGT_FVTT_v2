---
file: module/rules/actions.mjs
sha: caa890cbd81b84c9
runs: pure (layer rules)
---
# module/rules/actions.mjs

What a selected Unit may do, besides using an ability: the seventeen actions of the bar.

## Does

Each entry has an icon, a label, the `kind` it bills (null bills nothing), and `available`, which gives a context or null for no
button. Some give a button that is blocked with a reason, so a player learns why. Structures, the defeated, and a Unit whose actions
ended this Turn get none.

## Holds

- `UNIT_ACTIONS`, `availableActions(unit, board)` : in the same order, with their context.
- `ACTION_EXEMPT_KINDS` : `skill`, `np`, `spell`, billed by an ability's own button.

## Connects

- import module/rules/granted.mjs : what a Riding or another Skill grants
- import module/rules/gather.mjs, module/rules/relations.mjs : whom it may gather for, and give to
- import module/rules/bounded-fields.mjs, module/rules/nameless-forest.mjs : the ways to escape
- import module/rules/movement.mjs, module/rules/platforms.mjs, module/domain/geometry.mjs : MOV left, boarding, jumping, reach
