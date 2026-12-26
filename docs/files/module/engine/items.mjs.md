---
file: module/engine/items.mjs
sha: ad56fd223aa9273d
runs: client (the GM's)
---
# module/engine/items.mjs

Hands an Item over, or uses one.

## Does

The limit of a Turn is counted on the giver, not on the Item. An Item given to one who hands on to his Master goes there; with the Master away it is
left on the giver's panel. A descriptor it does not know is warned of and does nothing.

## Holds

- `giveItem({fromId, toId, itemId, count})` : `{ok, toId, redirected, leftOnFloor}`. `useItem({unitId, itemId})`, `toIntents(descriptors, ctx)`.

## Connects

- import module/rules/items.mjs : may it, and what follows
- import module/engine/board.mjs, module/domain/tick.mjs, module/domain/enums.mjs : the Units, spans
- import module/engine/intents.mjs, module/engine/applier.mjs : writes
