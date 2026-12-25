---
file: module/engine/gather.mjs
sha: bcc6c8642fc8e5de
runs: client; asks the GM when it is a player's
---
# module/engine/gather.mjs

Gather: a Unit gives its Move and Attack to raise a pool of its own side, such as the Hanging Gardens' Construction.

## Does

What it gives and to whom is written on the pool's owner. With several pools the player picks. A full pool is refused with its count. It
marks the Unit as moved, attacked and gathered. A card says before and after.

## Holds

- `gather({actorId, ownerId})` : `{ok, reason, amount}`.

## Connects

- ask @operation gather : on the GM's client
- late-import module/net/socket.mjs : the way there
- import module/rules/gather.mjs, module/rules/identity.mjs, module/domain/resources.mjs : the offers, and names of owner and pool
- import module/engine/board.mjs, module/engine/war.mjs, module/engine/budget.mjs, module/engine/scheduler.mjs : the board, the Turn's pools, the Region's scale
- import module/engine/ask.mjs, module/engine/intents.mjs, module/engine/applier.mjs, module/engine/public-identity.mjs : asks, writes, says
