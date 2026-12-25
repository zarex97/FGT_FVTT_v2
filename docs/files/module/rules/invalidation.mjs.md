---
file: module/rules/invalidation.mjs
sha: 395c258e74220017
runs: pure (layer rules)
---
# module/rules/invalidation.mjs

Which cached answers a change makes stale.

## Does

A table from what happened to what must be worked out again. What changes whether a Unit can act also changes the protection of
the Master beside it, though nobody moved. An unknown event clears nothing. A move also clears its ZON partner's answer.

## Holds

- `invalidationsFor(event, ctx)` : targets, some for one Unit (`snapshot:<id>`).
- `CAN_ACT_INVALIDATORS`, `affectsCanAct(defId)`. `INVALIDATION_TARGETS` : the closed list.

## Connects

None.
