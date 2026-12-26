---
file: module/data/index.mjs
sha: 933de9fcd2833603
runs: browser
---
# module/data/index.mjs

Gathers every data model for `module/fgt.mjs`, which registers them.

## Does

It passes on names and nothing else.

## Holds

It exports only what it passes on.

## Connects

- reexport module/data/actor/servant.mjs, module/data/actor/master.mjs, module/data/actor/simple.mjs : Actors
- reexport module/data/item/ability.mjs : Items
- reexport module/data/misc.mjs : effect, match, combatant
- reexport module/data/regions.mjs : Region behaviours
