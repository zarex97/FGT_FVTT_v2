---
file: module/engine/disguise.mjs
sha: 25a003e1da733a27
runs: client (the GM's)
---
# module/engine/disguise.mjs

Ends a Disguise when one Attack takes 10% of its bearer's Max Health.

## Does

The hits of one declaration are added up in memory, so a reload in the middle starts the sum again.

## Holds

- `noteHitOnDisguised(state, result, write)` : did it end. `disguisingMode(actor)` : the Mode that put it on.

## Connects

- import module/engine/board.mjs, module/rules/disguise.mjs : is this Unit disguised
- import module/engine/intents.mjs : switches the Mode off, with the reason `hit`
