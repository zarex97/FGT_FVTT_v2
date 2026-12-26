---
file: module/engine/gm-slot.mjs
sha: efd9d630e3eba434
runs: client (the War's GM)
---
# module/engine/gm-slot.mjs

Plays the last Turn of a Round, the GM's, when the table lets the clock answer for the GM.

## Does

Each Unit the GM drives makes its Normal Attack on the nearest, one after another, waiting for each Combat Process to end. Then the Turn ends. A
refused Attack is a card, not a stop. A flag keeps where it began, so a reload goes on and no Unit Attacks twice.

## Holds

- `playGmSlot(combat)`, `attachGmSlot()` : goes on after a load.

## Connects

- hear @hook canvasReady : a slot left part-way
- import module/engine/war.mjs, module/engine/board.mjs, module/engine/player-wait.mjs : the War, and does the clock answer
- import module/engine/form-range.mjs, module/rules/compulsion.mjs, module/rules/control.mjs, module/rules/concealment.mjs, module/domain/geometry.mjs : who swings at whom
- import module/engine/combat-process.mjs : is a Process still open
- late-import module/engine/attack.mjs : makes the Attack
- import module/engine/public-identity.mjs : names on the card
