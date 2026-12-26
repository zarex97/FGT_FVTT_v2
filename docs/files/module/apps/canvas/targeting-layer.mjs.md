---
file: module/apps/canvas/targeting-layer.mjs
sha: b495fc327ad49856
runs: client
---
# module/apps/canvas/targeting-layer.mjs

Aiming on the board. It draws what the rules answer and gives back the choice; it decides nothing.

## Does

1. Five ways to aim: one of four directions, a panel in reach, a Unit, a landing panel from a list, and panels painted by hand.
2. After an aim the area is put on the scene for all to see, and the review asks who is hit. One may aim again.
3. A refusal is said while one still aims. A Grail in the area must be clicked twice.
4. A cancelled aim is null. When it ends, the layer that was active and the tokens that were selected come back.
5. When nothing can be aimed at it says why, at most three reasons, for Units this screen shows.

## Holds

- `TargetingLayer` : `pick(args)`, `pickDestination(args)`, `paintPanels(args)`, `cancel()`.
- `pickTarget(args)`, `pickDestination(args)`, `pickPaint(args)`, `cancelPick()` : the same from outside.
- `mirrorTargets(units)` : marks them as Foundry's targets too. `registerTargetingLayer()`.

## Connects

- import module/rules/targeting/resolve.mjs, module/rules/legality.mjs : what is legal, and why not
- import module/apps/canvas/{seen-here,session-keys,target-region,target-review,targeting-hud}.mjs : its parts
- import module/domain/geometry.mjs, module/engine/board.mjs, module/engine/public-identity.mjs : distance, a side's colour, names
