---
file: module/engine/applier.mjs
sha: 6ed80c7cc53217f2
runs: client
---
# module/engine/applier.mjs

The only place where intents become writes.

## Does

A batch with one bad intent is refused whole. First removals run their own clauses, effects go through the landing, elements and heals are worked out, cuts
get their bonus. Then it is sorted, and written group by group; what this client may not write goes to the GM. With `lines` it says what really changed, read
before and after.

## Holds

- `applyIntents(intents, {io, canWrite, isGM, source, moment, process, sink, lines})` : `{applied, proxied, prompted, lines}`. `applyWorldIntents(intents, source, {sink, lines})`, `planApplication(intents, {canWrite, isGM})`.
- `resolveHealing(intents)`, `healingPercent(unit, source)`, `cooldownCutBonus(unit, ability, {natural})`, `mergeStages(intents)`, `riderOptions(effect)`.
- `cooldownLine(name, before, after)`, `statChangeLine(intent, before, after)`, `poolsBefore(intents)`, `poolLinesAfter(pools)`.

## Connects

- import module/domain/resources.mjs, module/rules/{costs,items,registry}.mjs : names, who may hold an Item
- import module/engine/{board,intel,intents,public-ability,war}.mjs : the Units, the cloak, the order, tags
- late-import module/engine/{io,board,landing,scheduler}.mjs, module/rules/{ability-use,registry}.mjs, module/rules/damage/pipeline.mjs, module/rules/platforms.mjs : works a batch out before it is written
- late-import module/engine/{auto-counter,movement-hooks,platforms,public-identity,schedule,summoning,transform,true-name}.mjs : what a write brings with it
