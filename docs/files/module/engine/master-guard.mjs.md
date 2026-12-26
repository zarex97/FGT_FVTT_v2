---
file: module/engine/master-guard.mjs
sha: 0ecf379cb110de1e
runs: client (the GM's)
---
# module/engine/master-guard.mjs

When an Attack is aimed at a guarded Master, a Servant may take it.

## Does

A guard beside the Master takes it at once. One within 2 rolls Agility against the attacker, the nearest first, until one passes; that one is
moved beside the Master. Every roll is on the card, passed or not. A guard with nowhere to stand stops the asking.

## Holds

- `guardMasterTarget({attackerId, targetId})` : the guard's id, or null.

## Connects

- import module/rules/master-guard.mjs, module/rules/movement.mjs, module/rules/checks.mjs : which case, where to stand, the check
- import module/engine/board.mjs, module/engine/io.mjs, module/engine/war.mjs : the board, the token, the Turn
- import module/engine/intents.mjs, module/engine/applier.mjs, module/engine/public-identity.mjs : the log and the card
