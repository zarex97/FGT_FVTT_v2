---
file: module/engine/fields.mjs
sha: 689f1e64e62ed272
runs: client (the War's GM)
---
# module/engine/fields.mjs

Bounded fields on the board: opens them, runs what they do to those inside, takes their upkeep, redraws and closes them.

## Does

A field is a Region with a behaviour of its own, seen by all. Its size, branch, centre and rolled radius are settled as it opens, and those inside make
contact. An event asks each living Unit inside, with an Evade if the sheet gives one. One that cannot pay is closed. Closing takes along what it painted,
summoned and inflicted, and says why. Passive fields open with their owner and are brought up to date with their ability.

## Holds

- `createField(ability, actor, board, {targetId})`, `openFieldFromMarks(ability, actor, square)`, `placeChosenField(ability, actor, centre)`, `ensurePassiveFields()`, `fieldDataOf(spec)`, `shapeOf(panels, scene)`.
- `regionSizedTargeting(spec, ability, warRegion)`, `regionSizedShape(geometry, warRegion)`, `fieldVisibility()`, `fieldsToShow(regions)`, `staleRuleAxes(stored, spec)`, `boundPlacement(beside, field, board, random)`.
- `runFieldEvents(event, options)` : intents. `runUpkeep(tick, {round, ended})`, `returnBanished(tick)`, `stampFieldEntries(unitIds, fieldIds)`, `tallyAgainstField(fieldId, {npTags, damage})`, `resetFieldWindows()`.
- `endField(fieldId, reason, {logged})`, `deactivateField(fieldId, reason)`, `expireFields(tick)`, `closeDecidedDuels()`, `markFieldEnd(fieldId, ownerId, {cooldownBonus})`, `lockOutField(field)`, `mayDeactivate(field, unitId)`, `deactivationReason(field, unitId)`, `ownTurnOf(field)`.
- `behaviorFor(fieldId)`, `repaintField(fieldId, panels)`, `syncDerivedFields()`, `offerReshape(board)`.

## Connects

- emit @hook fgtFieldChanged, @hook fgtOfferReshape : one opened or closed, its owner wants to redraw it
- import module/domain/{health,tick}.mjs, module/rules/{bounded-fields,checks,costs,granted,listed-abilities,options,platforms,predicate,relations}.mjs, module/rules/fields/pool.mjs : who is inside, who pays, how long
- import module/engine/{applier,ask,board,intents,io,public-ability,public-identity,terrain,war}.mjs : asks, writes, ground, names
- late-import module/rules/{effect-flow,environment}.mjs : an effect given on opening, a Civilian's reward
- late-import module/engine/{attack,escape,field-report,landing,platforms,queued-ends,roll-adjust,scheduler,skill-use,summoning}.mjs : damage, cards, summons, ends
