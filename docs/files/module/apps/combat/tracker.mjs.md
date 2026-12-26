---
file: module/apps/combat/tracker.mjs
sha: 2b362df31137659b
runs: client
---
# module/apps/combat/tracker.mjs

Foundry's combat tracker, with sides in it and not tokens.

## Does

It shows the War of the scene on screen, unless the GM picked another. A GM may add one side or all, and is asked to when a new Combat is made.

## Holds

- `FGTCombatTracker`, `registerCombatTracker()`.

## Connects

- hear @hook canvasReady : another scene, another War
- import module/engine/board.mjs, module/engine/war.mjs : the sides, the War
