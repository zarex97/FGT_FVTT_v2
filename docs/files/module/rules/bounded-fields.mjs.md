---
file: module/rules/bounded-fields.mjs
sha: 3a8094d16df010f2
runs: pure (layer rules)
---
# module/rules/bounded-fields.mjs

Bounded fields: their panels, who may cross, what the border stops, what holds inside, how long they last, what breaks them.

## Does

A field is data on those six lines and no field is named here. It lies on one level. To its owner it counts as an ally's. A crossing is free, refused, or needs
a roll; each failed escape raises the chance. A sealed border stops attacks and effects apart from each other. Inside, a rule goes to a
Unit by relation, kind and exemption, through the engine's own elements; one that moves a stat is written at once. A ghost is in no field.

## Holds

- `panelsOf(field, board)`, `contains(field, panel, board)`, `levelOf(field, board)`, `castLevel(ability, casterLevel)`, `chosenCentres(owner, board)`, `randomFreePanelIn(field, board, random)`.
- `membershipVerdict(field, unit, direction, board)` : `{ok, reason}`. `veteranStatus`, `canAttemptEscape(field, unit, opts)`, `escapeAttempt(field, unit, opts)`.
- `isolationBlocks(field, attacker, target, board, ctx)`, `isolationBlocksEffect(field, source, target, board)`, `anyBoundaryBlocksEffect(source, target, board)`.
- `interiorModifiers(field, unit, board)`, `interiorContributions(field, unit, board)`, `STAT_INTERIOR`, `isExempt(spec, unit, board)`, `hasCategory(unit, category, minRank)`, `selectBranch(spec, options)`.
- `annotateFields(units, board)` : `fields`, `ownedFields`, `ownerMasterPanel`, and what the rules inside give.
- `haltIndex(path, unit, board)`, `pushOutPlan(panels, board, keepIds)`, `duelDecided(field, isDefeated)`, `luckChecksBlocked(unit)`, `withoutForeignEffects(unit, instances, board)`.
- `extensionFor(field, payer)`, `vulnerabilityTriggered(field, event)`, `breakingCatch(board, args)`, `unitIdsOfTurn(board, factionId)`.
- `revertingActionFor(field, defId)`, `leavePatch(effect, def, opts)`, `reentryPatch(effect, action)`, `legalRepaint(field, panels, anchorPanel)`, `mayReshape(field, unit)`.
- Passed on: `NP_TAG_SCALE`, `NP_TAG_QUALIFIERS`, `scaleOf`, `scaleTagOf`, `meetsTagThreshold`.

## Connects

- reexport module/rules/np-scale.mjs : the scale of Noble Phantasms
- import module/rules/np-scale.mjs : what breaks or pierces a field
- import module/domain/geometry.mjs, module/domain/health.mjs, module/domain/rank.mjs, module/domain/tick.mjs : panels, prices, Ranks, spans
- import module/rules/elements.mjs : runs the rules inside
- import module/rules/predicate.mjs, module/rules/options.mjs, module/rules/items.mjs, module/rules/relations.mjs : for whom a rule holds
- import module/rules/granted.mjs, module/rules/listed-abilities.mjs : ghosts, and a field that is sealed
