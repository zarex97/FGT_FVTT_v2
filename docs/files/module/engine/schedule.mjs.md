---
file: module/engine/schedule.mjs
sha: f9056fac4b764979
runs: client (the GM's)
---
# module/engine/schedule.mjs

A strike that lands Turns after it was used (Enki), and one fired after its owner fell (Antares Snipe).

## Does

What is pending lies in a flag on the Combat. A strike is taken off the list before it is fired, so it cannot fire twice. Enki is lost if its
caster falls; a shot after death is lost if its target falls, and may be held until its condition holds. Each step is a public line.

## Holds

- `pendingStrikes(combat)`, `scheduleStrike({ability, attacker, self})`, `shiftStrikes(ownerId, delta, source)` : how many moved.
- `runScheduledStrikes(tick)` : `{fired, cancelled}`. `schedulePosthumous(unitId, killerId)`.

## Connects

- import module/domain/tick.mjs, module/rules/options.mjs, module/rules/predicate.mjs : when, and may it
- import module/engine/{applier,board,intents,public-ability,public-identity,war}.mjs : the writes and names
- late-import module/engine/skill-use.mjs, module/engine/attack.mjs : places the mark, resolves the hit
