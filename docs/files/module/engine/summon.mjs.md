---
file: module/engine/summon.mjs
sha: ee46a8a8a3b136eb
runs: client (the GM's)
---
# module/engine/summon.mjs

Summons a Servant: rolls its setup, lets the GM roll lines again, and only then makes the actor.

## Does

Nothing is written until the commit, which refuses a Servant of the other ruleset. Master and Region raise Parameters as steps of their own. A
Servant that comes with partners brings them. Old Servants with no rolls get them once. A Master's setup is rolled here too.

## Holds

- `rollLine(line)`, `rollSetupPlan(plan)`, `prepareSummon(spec)`, `rerollSummonLine(prepared, lineId)`, `reviseSummon(prepared, changes)`, `commitSummon(prepared, {withPartners})`, `summonServant(args)`.
- `ensureSetupRolls()`, `rollMasterSetup({masterId, confirm})`, `servantCatalogue({ruleset})`, `rulesetOfPack(collection)`, `setWarRegion(region, war)`.
- `mergeGrants(steps, source)`, `applyGrants(lines, sheet, granted)`, `sheetPatch(lines, sheet, bakedGrants, warRegion)`, `setupAdjustment(prepared)`, `adjustSummonLine(prepared, lineId, delta)`.

## Connects

- import module/rules/{environment,setup-rolls,summon-grants,war-setup}.mjs : what is rolled and how it adds up
- import module/engine/board.mjs, module/engine/war.mjs : the Master, the War
- late-import module/engine/io.mjs : hands it an Item its die gave
