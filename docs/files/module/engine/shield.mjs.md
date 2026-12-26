---
file: module/engine/shield.mjs
sha: a019b35d4eeec7cb
runs: client (the GM's)
---
# module/engine/shield.mjs

A barrier with Health of its own between an attack and its target, such as Rho Aias.

## Does

It runs after the pipeline. The pool is on the ability of the one who raised it, shared by all it covers. What it loses may cost its owner Health, down
to a floor. A barrier may hold back an attack's effects until it breaks. Used again, it is filled whole or by half of what is left, as its sheet says.

## Holds

- `absorb(defender, total, ctx)` : `{through, absorbed, intents, source, broken}`. `landBarrier(result, barrier)` : puts it on the damage result.
- `ridersHeldBy(defender, options)` : the barrier's name, or null. `refreshShield(item)` : the pool.

## Connects

- import module/rules/registry.mjs, module/rules/predicate.mjs : which effects absorb, and when the pool has a floor
- import module/engine/board.mjs, module/engine/intents.mjs, module/engine/public-ability.mjs : its owner, the writes, its name
