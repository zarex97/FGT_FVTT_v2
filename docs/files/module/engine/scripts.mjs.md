---
file: module/engine/scripts.mjs
sha: 1481c4450b44d651
runs: client (the GM's)
---
# module/engine/scripts.mjs

The closed list of scripts a sheet may name. Content can never bring code of its own.

## Does

There are two, both Nursery Rhyme's. A name outside the list does nothing and is warned of.

## Holds

- `SCRIPTS`, `runScript(name, ctx)` : a list of intents.

## Connects

- import module/engine/glass-game.mjs : both scripts
