---
file: module/apps/actor-sheet/present.mjs
sha: 408dccdd75cae4ab
runs: pure
---
# module/apps/actor-sheet/present.mjs

The arithmetic of the sheet, shared with the action bar: bars, Ranks, clocks, refusals, costs, effects as rows.

## Does

It needs no world, but for the effects' names. A written figure and the one in force are both shown when they differ.

## Holds

- `resourceBar(resource)`, `parameterTiles(parameters, grantedSteps, effective)`, `rankSegments(rank)`, `baseAttackTiles(written, effective)`.
- `portraitCard(facts)`, `PORTRAIT_CARD_TYPES`, `CLASS_ICONS`, `isBlankPortrait(img)`.
- `remainingTurns(expiry, tick)`, `ticksLabel(turns, turnsPerRound)`.
- `abilityState(verdict, options)`, `abilityNamesOf(actor)`, `abilityCost(cost, master, unit)`.
- `groupEffects(instances, lookup, unit, now)`, `describeModifier(mod)`.

## Connects

- import module/domain/enums.mjs, module/domain/health.mjs : the Rank letters, Health
- import module/engine/scheduler.mjs : what a periodic effect deals
- import module/rules/{budget,effect-instance,registry}.mjs : what prevents, strength and kind, names
