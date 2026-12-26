---
file: module/engine/landing.mjs
sha: 39ab146b1e8d814a
runs: client (the GM's)
---
# module/engine/landing.mjs

The one door by which an effect lands on a Unit: chance, size, wards and what it does on arrival.

## Does

In order: is there anything to land, how strong, the die only if the chance can fail, a ward its holder may spend, a Luck Check to prevent it, then what it
does as it lands. It decides and gives back writes; `landEntry` writes between applications. What fails may have an `otherwise`. An effect with no
definition is warned of.

## Holds

- `landEffect(entry, ctx)` : `{outcome, reason, chance, intents, roll, polarity, trace, summary}`. `landEntry(entry, ctx, {write, reread})` : a row for each application.
- `OTHERWISE_ON`, `otherwiseFires(entry, outcome)`.

## Connects

- import module/domain/geometry.mjs, module/domain/health.mjs : how far, how much is left
- import module/rules/{registry,effect-instance,effect-flow,elements,snapshot,count}.mjs : the definition, its size and chance
- import module/rules/{options,predicate,relations,checks,difficulty,bounded-fields,revival,untouchable,use-record}.mjs : conditions, the Luck Check, what may not be reached
- import module/engine/{effect-applier,scheduler,intents}.mjs : the decision, the handlers of `onApply`, the writes
- import module/engine/{ask,board,public-identity,war}.mjs : asks, the Units, names
