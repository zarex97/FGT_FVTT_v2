---
file: module/engine/turn-opening.mjs
sha: ffc2935a59d31038
runs: client (the GM's)
---
# module/engine/turn-opening.mjs

Opens a Turn for play: fills its side's pools, then takes off the mark that says it is not ready.

## Does

The War is marked in the update that moves the Turn (`module/documents/combat.mjs`), so nobody plays on the last Turn's pools.

## Holds

- `openTurn(combat, factionId)`.

## Connects

- import module/engine/budget.mjs : fills the pools
- import module/engine/war.mjs : the mark's name, and whether it stands
