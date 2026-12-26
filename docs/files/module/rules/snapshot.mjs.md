---
file: module/rules/snapshot.mjs
sha: d9d3b74cc3859884
runs: client (reads the effect registry; reads documents it is handed)
---
# module/rules/snapshot.mjs

Turns actors into plain Units, and Units into a board: what every rule reads.

## Does

`snapshotUnit` copies an actor's fields, runs all its rule elements, and gives one Unit. A field that is not copied here does not exist for the
rules. `snapshotBoard` then settles what depends on others, in a fixed order: twins, legions, bonds, ZON, Master's rank, control, allies, terrain,
platforms, fields, Day and Home Base, Region, foreign effects, compulsions, summons, auras, Counts of the board. A Turn or Round record from an
earlier Turn reads as empty. A Unit whose terrain is known has its rules collected again, but only four lists of the result are kept, and that
drops the target a pursuing summon is bound to.

## Holds

- `snapshotUnit(actor, opts)`, `snapshotBoard({scene, actors, settings})`, `DIFFICULTIES`.
- `contributionsOf(actor, opts)` : all it contributes. `abilityRecordOf(item, overrides)`, `attributesOf(actor, opts)`, `expressionRefs(actor, extras)` : what an `@` path reads.
- `resolveRuleValues(rule, magnitude, npMagnitude)` : fills in `@magnitude` and `@npMagnitude`. `negatingEffectOf(item, actor)`, `activeSustainability(actor)`.
- `turnStateAt(raw, tick)`, `turnWrite(raw, tick, patch)`, `roundStateAt(raw, round)`, `roundWrite(raw, round, patch)`.
- `applyBaseAttackModifiers(unit)`, `applyRegionBonus(unit, warRegion)` : once each. `annotateBoardCounts(units, board)`, `annotateSummoner(units)`, `annotateSummonsActed(units)`, `annotateLastOfSummonGroup(units)`.

## Connects

- import module/rules/elements.mjs, module/rules/registry.mjs, module/rules/options.mjs, module/rules/count.mjs, module/rules/effect-instance.mjs, module/rules/effects/families.mjs : runs the elements of abilities and effects
- import module/domain/*.mjs : Ranks, tables, spans, Health, Attributes, records, where a token stands
- import module/rules/{zon,linked-group,named-units,auras,aura-index,terrain,bonds,environment,compulsion,control,bounded-fields,platforms}.mjs : the passes over the board
- import module/rules/{master-rank,cs-namespacing,form,bug-space,skill-theft,summon-grants,concealment,modes,movement,setup-rolls}.mjs : what one Unit is, holds and may still do
