---
file: module/engine/faction-ownership.mjs
sha: 1e432a86954be20f
runs: client (a GM's)
---
# module/engine/faction-ownership.mjs

Gives the players of a Faction Foundry's ownership of its Units, and takes it from the others.

## Does

Every player's entry is set, not only added. A Unit the GM drives, and what it summoned, may only be watched. Units of another War are left alone.

## Holds

- `FactionOwnership` : `attach()`. `syncAll(rows, war)`, `syncOne(actor, rows)`.

## Connects

- hear @hook fgtFactionsChanged : the whole roster
- hear @hook updateActor, @hook createActor : one Unit got a Faction
- import module/engine/board.mjs, module/engine/war.mjs : the roster, and which War a Unit is in
- import module/rules/control.mjs, module/rules/form.mjs : is it the GM's
