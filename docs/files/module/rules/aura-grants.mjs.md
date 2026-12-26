---
file: module/rules/aura-grants.mjs
sha: e188069e7a69322f
runs: pure (layer rules)
---
# module/rules/aura-grants.mjs

Which Units should hold an effect because an aura gives it, and which should lose one.

## Does

Most auras are read off the board. One with `grantsEffect` changes maxima, so its recipients must hold a real effect. The plan
compares who stands within reach now with who holds an instance marked `auraGrant`. Reach is footprint to footprint. Only
Servants, Masters and summons receive.

## Holds

- `auraGrantPlan(board)` : `{add: [{unitId, effectId, sourceId}], remove: [{unitId, instanceId, effectId}]}`.

## Connects

- import module/rules/relations.mjs : ally, self, enemy
- import module/rules/count.mjs : `unitDistance`
