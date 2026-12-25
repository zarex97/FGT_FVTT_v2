---
file: module/engine/modes.mjs
sha: c563f169a5ac1254
runs: client (a GM's)
---
# module/engine/modes.mjs

Switches Modes on and off by themselves: compelled, forced, bought off for a time, or ended by a Turn.

## Does

It runs whenever something that may change the answer is invalidated, one run at a time; a change heard during a run is not looked at again.
What was switched is said on a card.

## Holds

- `reconcileForcedModes(board)` : what was switched on. `turnEndModeIntents(units, tick)`, `attachForcedModes()`.

## Connects

- hear @hook fgt.invalidate : `compulsions`, `board` or `all`
- import module/rules/modes.mjs : which ones
- import module/engine/board.mjs, module/engine/war.mjs, module/engine/intents.mjs, module/engine/applier.mjs : the board, the Turn, the writes
- import module/engine/public-identity.mjs, module/engine/public-ability.mjs : names on the card
