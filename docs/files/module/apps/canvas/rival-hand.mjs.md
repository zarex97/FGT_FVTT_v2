---
file: module/apps/canvas/rival-hand.mjs
sha: 5b2274592d686852
runs: client
---
# module/apps/canvas/rival-hand.mjs

Hides a rival's cursor, ruler, pings, targets and planned moves in a War with closed information.

## Does

It wraps Foundry's layers and user class before the canvas is made. Allies, the GM, and everybody in an open War are shown as Foundry does.

## Holds

- `isRivalHand(user, viewer)`, `registerRivalHand()`.

## Connects

- import module/engine/board.mjs, module/engine/war.mjs : whose side, is the War closed
