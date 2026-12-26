---
file: module/engine/substitution.mjs
sha: 7482df10f8d34224
runs: client (the GM's)
---
# module/engine/substitution.mjs

Gilles steps out of an Attack: pays a cooldown, moves up to 4, and leaves Horrors, one of which is hit instead.

## Does

The player picks which ability pays and where to go; without an answer the first payable one and the nearest free panel are taken. The
Combat Process then has a new defender, the Horror on the panel he left, and it may not react.

## Holds

- `substituteIntoAttack({state, ownerId, used, rebind})` : the new Process state, or the old when it cannot be done.

## Connects

- import module/engine/board.mjs, module/engine/public-identity.mjs : the Unit, and names
- import module/engine/cooldown.mjs, module/engine/intents.mjs, module/engine/applier.mjs : the price and the Move
- late-import module/engine/ask.mjs, module/engine/skill-use.mjs, module/rules/movement.mjs : asks, picks a panel, finds a free one
- late-import module/engine/summoning.mjs : places the Horrors
