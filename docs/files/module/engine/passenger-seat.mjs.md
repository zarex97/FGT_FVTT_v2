---
file: module/engine/passenger-seat.mjs
sha: cb9aacaa2c9389b7
runs: client (the GM's)
---
# module/engine/passenger-seat.mjs

Carries a Master along when its Servant has moved, by a drag or a ride.

## Does

Only with Riding's grant, and when the Servant's switch says so. If the Master cannot land there, a notice says why and it stays.

## Holds

- `carryMasterAlong({servantId, from, to})`.

## Connects

- import module/rules/granted.mjs, module/rules/movement.mjs : may it, and where it lands
- import module/engine/board.mjs, module/engine/io.mjs : the board, and moves the token
- import module/engine/intents.mjs, module/engine/applier.mjs, module/engine/public-identity.mjs : the log line
