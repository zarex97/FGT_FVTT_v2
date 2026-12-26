---
file: module/engine/invalidation-hooks.mjs
sha: 1f1cd832fe998218
runs: client
---
# module/engine/invalidation-hooks.mjs

Tells what has gone stale when a document changes, and checks once a Round that all clients see one board.

## Does

It puts a change into words such as `auraIndex` or `compulsions` and raises `fgt.invalidate`. A moved token waits for its animation, since its
position reads the middle of it until then. The GM's client sends a checksum of its board each Round; a client that counts another one draws again.

## Holds

- `invalidate(targets)`, `attachInvalidation()`. `canvasAuraIndex()` : nothing calls it.

## Connects

- import module/rules/invalidation.mjs, module/rules/aura-index.mjs, module/rules/desync.mjs : the table, the index, the checksum
- import module/engine/board.mjs, module/engine/war.mjs, module/net/socket.mjs : the board, the Round, the broadcast
- emit @hook fgt.invalidate : with the words
- hear @hook updateActor, @hook updateItem, @hook updateToken, @hook createToken, @hook deleteToken : what changed
- hear @hook createActiveEffect, @hook updateActiveEffect, @hook deleteActiveEffect : an effect came, changed or went
- hear @hook createItem, @hook deleteItem : an ability came or went
- hear @hook combatTurnChange, @hook combatRound, @hook canvasReady : a new Turn, Round or scene
- hear @hook fgt.boardChecksum : the GM's checksum
