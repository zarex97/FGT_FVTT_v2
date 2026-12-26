---
file: module/apps/actor-purge.mjs
sha: 1076c347b51e959d
runs: client (a GM's)
---
# module/apps/actor-purge.mjs

The window that deletes actors together with their tokens and with what other actors remember of them.

## Does

One filters, ticks and confirms. Ticks stay when the filter changes, and the window says how many are out of sight. It plans again from the world when pressed. Tokens go first, then the mentions, then the actors. A second button clears tokens whose actor is gone.

## Holds

- `ActorPurge` : `open()`.

## Connects

- path templates/apps/actor-purge.hbs : the page
- import module/rules/purge.mjs, module/engine/board.mjs, module/engine/war.mjs : the plan, the sides, the War
