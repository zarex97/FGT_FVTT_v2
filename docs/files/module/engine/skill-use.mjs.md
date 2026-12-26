---
file: module/engine/skill-use.mjs
sha: 563f0f46b63314d3
runs: client (the GM's)
---
# module/engine/skill-use.mjs

Uses an ability that is not an Attack, and runs the phases an ability is made of.

## Does

Gate, targets, tier, criteria, may it fail, then the phases one by one, then the price, clock and record, then the card. Each phase kind has a case and
each real change is a row; a kind it does not know is only warned of in the console. A Noble Phantasm's phases on its own user, and on none but him, run here too.

## Holds

- `useSkill({actorId, abilityId, placement, bypassesCategoryLimit, atWindow, anyMoment})` : `{ok, applied, use}` or a reason.
- `resolveSkillTargets(ability, self, board, placement)`, `legalSkillTargets(ability, actor, placement)`, `spendTier(actor, ability, self)`, `rollUseFailure(actor, ability, self)`, `useFailurePatch(fails, ability, self)`, `postUseFailureCard(actor, ability, fails)`, `rollConcealmentBreak(actor, ability, self)`, `fireAbilityUsed(actor, ability, {involvedIds})`.
- `CASTER_PHASES`, `runCasterPhases(ability, actor, board, extras)`, `runCasterChannel(ability, actor, board)`, `runAfterPhaseZones(ability, actor, areaPanels)`, `applySelfRiders(ability, actor, {ride, when})`, `resolveWithoutProcess(spec)`, `endExpendedFields(ability)`, `runDeactivationPayout(item, actor, endedBy)`, `runGrantedPhases(actor, {name, phases})`, `modeIntent(phase, unitId, source)`.
- `costIntents(cost, self)`, `commandSpellCostIntents(cost, self)`, `postCostCards(charged, {ability, self})`, `postCard(actor, ability, targets, applied)`, `checkLine(label, kind, outcome)`, `resourceValue(doc, key)`, `resourceLine(key, before, after)`, `cooldownChanges(phase, doc, board, self, target)`, `selectAbilities(change, doc, self)`. `cooldownLine`, `statChangeLine` : passed on.
- `createStructure(phase, ability, actor, board)`, `actorFromPacks(contentId)`, `zonePaintArgs(...)`, `zonePaints(...)`, `fortressesNearby(self, board, from)`, `pickMoveDestination(doc, unit, board, panels)`.

## Connects

- path templates/chat/skill.hbs : the card
- import module/domain/{geometry,resources,tick}.mjs, module/rules/targeting/{resolve,shapes}.mjs : who and where
- import module/rules/{ability-use,bounded-fields,budget,card-visibility,checks,concealment,copy,costs,count,effect-duration,effect-flow,elements}.mjs : the rules a phase asks
- import module/rules/{miss,movement,options,phase-chance,platforms,predicate,registry,relations,removal,roll-table,snapshot,tiers,use-failure,use-record}.mjs : and more of them
- import module/engine/{applier,ask,board,budget,cooldown,fields,intents,io,landing,platforms,press-gate}.mjs : the gate, asks, writes
- import module/engine/{public-ability,public-identity,scheduler,shield,summoning,terrain,war}.mjs : names, summons, ground
- late-import module/domain/geometry.mjs, module/rules/{concealment,movement}.mjs, module/engine/{ask,attack,bug-space,channel,concealment,dimension,fields,intel,platforms}.mjs : each for its phase
- late-import module/engine/{public-identity,queued-ends,roll-adjust,round-phase,scheduler,stolen-skills,summoning,teaching,transform,true-name}.mjs : each for its phase
