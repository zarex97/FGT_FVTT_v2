---
file: module/engine/stance.mjs
sha: b0f8f77d0386a439
runs: client (the GM's)
---
# module/engine/stance.mjs

Offers a Unit's owner a change of stance at a moment of an attack, such as Achilles getting off.

## Does

It asks only when the rules open a change at that moment. No answer changes nothing.

## Holds

- `offerStanceTransition(unitId, at)` : the stance taken, or null.

## Connects

- import module/rules/stance.mjs : what is open now
- import module/engine/ask.mjs, module/engine/board.mjs : asks the owner about the Unit on the board
- import module/engine/applier.mjs, module/engine/intents.mjs : writes `setStance`
