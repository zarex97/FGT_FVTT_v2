---
file: module/engine/scheduler.mjs
sha: 7c862265d089db3a
runs: pure
---
# module/engine/scheduler.mjs

What a Turn's or a Round's start and end owe, as intents; and the one table of actions a handler may do.

## Does

At a Turn's end: handlers, clocks, periodic damage, standing effects, ends, ground, the tax on two Servants, stances, Sustainability, bodies, in this order. An
effect does not act on the Turn it ends. `resolveDefeat` tries revivals before it gives a defeat. Dice come from the caller by key, and an action whose
die is missing does nothing.

## Holds

- `endTurn(board, ctx)`, `beginTurn(board, ctx)`, `endRound(board, ctx)`, `beginRound(board, ctx)`, `clearBodies(units, ctx)`, `runDeferred(entries, board, ctx)` : intents.
- `fireEvent(event, units, ctx)`, `dispatch(action, unit, handler, ctx)`, `ACTION_KINDS`, `subjectOf(action, unit, ctx)`, `eventFilterPasses(filter, event)`, `pendingRolls(unit, event)`, `chanceKey(action, unit)`, `pickKey(action, unit)`, `randomPickPool(action, unit)`.
- `resolveDefeat(unit, ctx, cause)`, `revivedSaid(intents, unit)`, `advanceCooldowns(units, ctx)`, `cooldownRate(unit, ability, ctx)`, `tickPeriodics(units, when, ctx)`, `periodicDamageFor(instance, unit, effectDef)`, `flooredTick(amount, defId, unit, left)`.
- `expireEffects(units, ctx, reason, paused)`, `advanceEffects(units, ctx)`, `onExpireIntents(unit, instance, ctx)`, `onRemoveIntents(unit, instance, ctx)`, `checkRemovals(units, ctx)`, `regionScale(amount, scaledRegion, warRegion)`.

## Connects

- import module/domain/{enums,geometry,health,resources,tick}.mjs : distance, pools, Turns
- import module/rules/{count,effect-flow,effect-instance,environment,nameless-forest,options,periodic,predicate,registry}.mjs : counts, conditions, what ticks
- import module/rules/{relations,relationships,removal,revival,stance,summons,terrain,untouchable}.mjs : sides, revivals, ground
- import module/engine/{cooldown,intents,scripts}.mjs : clocks a group shares, the writes, named scripts
