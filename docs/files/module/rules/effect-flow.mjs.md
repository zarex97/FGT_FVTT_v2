---
file: module/rules/effect-flow.mjs
sha: 87650fdec053392a
runs: pure (layer rules); used by the tools
---
# module/rules/effect-flow.mjs

The Effect Entry, the one form in which a sheet says "apply this", and small rules about effects and undoing.

## Does

`entryOf` reads the three ways an entry is written and keeps only the 38 keys of `ENTRY_KEYS`, which the engine, the editor and the build
share. An inner `effect` wins over what stands beside it. A moved effect keeps its expiry, set right for a stopped clock, and lands without
a die. An unknown kind of action cannot be undone.

## Holds

- `ENTRY_KEYS`, `EFFECT_PARAMS`, `entryOf(raw, {phase, rule})`, `effectGatePasses(spec, rule, ctx)`.
- `applicationsOf(spec, rule)`, `stagesFor(entry, target)`, `chanceOf(entry, {distance, band})`, `timesOf(raw, ctx)`.
- `transferEffect(instance, from, to)`, `transferableFrom(units, spec)`, `removeStages(instance, stages, cause)`, `attackOptionsOf(options)`.
- `visibilityOf(instance, bearer)`, `canSeeEffect(instance, bearer, viewer)`, `CONFUSE_ACTIONS`, `confusedAction(unit, legalTargets, rolls)`, `canUndo(action, ctx)`.

## Connects

- import module/rules/predicate.mjs, module/rules/count.mjs : an entry's condition, and `times`
- import module/rules/effect-instance.mjs, module/domain/rank.mjs : polarity, and stages by Rank
