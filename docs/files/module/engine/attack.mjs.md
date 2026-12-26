---
file: module/engine/attack.mjs
sha: e7468d131c912eda
runs: client (the GM's)
---
# module/engine/attack.mjs

The attack, from declaration to applied damage: it drives each Combat Process, asks the players, rolls, and writes the result.

## Does

Declaring: the gates, the aim, the budget, the price, the windows at the start of the Phase, Civilians, one Process for each hit on each defender, a card each. The
state is on the card, so it outlives a reload, and one driver at a time moves it. On a rung that needs nobody it goes on by itself, waiting where a Command Spell
may be spent. The Damage Step rolls, runs the pipeline, asks Overpower, barriers, floors and the defeat chain, writes once, then lands what the attack
inflicts. When all Processes of a Phase are done its end runs once. A Civilian is met only after the price is paid.

## Holds

- Declares : `resolveAttack({attackerId, abilityId, placement, resume, preflighted, atWindow})`, `payAbilityPrice(spec)`, `buildAttackSpec(spec)`, `aftermathSpecFor(spec)`, `targetSpecForAttack(attacker, ability, options, board)`, `processRows(perTarget)`, `strikeBatches(states)`, `drawHit(state, standing)`, `drawnHitsPending(groupId)`, `instancesAgainst(...)`.
- Drives : `advanceAttack({messageId, event, abilityId, placement})`, `serialized(messageId, fn)`, `resumeStalledProcesses()`, `closedLuckRung(state)`, `coverStateFor(state)`, `flushAutoCounters(groupId)`, `runCheckPhase(phase, ability, state, defender, depth)`, `sealFromInside(spec)`.
- Describes : `describeAttack(spec)`, `attackFacts(attacker, defender, state, board)`, `attackIdentityOf(ability, options)`, `damageBlockFor(ability, options, attack)`, `processDelivery(state, board)`, `processDamagePreview(state, board)`, `previewContext(spec)`, `counterfactualAttack(spec)`.
- Damage and defeat : `standaloneDamage(spec)` for damage that is no Attack, `defeatFromDamage(unit)`, `woundOf(defender, total, options)`, `primeContentBaseAttacks()`.
- `postCriteriaCard(actor, ability, criteria)`, `criteriaLine(t, ability, criteria)`. `abilityKind`, `chance` : passed on.

## Connects

- import module/domain/{geometry,health,rank,tables}.mjs : distance, Health, Ranks
- import module/rules/damage/{dice-count,instances,pipeline,riders}.mjs, module/rules/{normal-attack,np-strength,injury,mag-seal,preview,cooldown-riders}.mjs : the number
- import module/rules/targeting/{facing,resolve}.mjs, module/rules/{cover,delivery,concealment,platforms,relations,relationships}.mjs : whom it reaches, and how
- import module/rules/checks/branches.mjs, module/rules/effects/families.mjs, module/rules/{checks,miss,counter,reactions,windows,difficulty,roll-log,roll-table}.mjs : checks and reactions
- import module/rules/{ability-use,copy,costs,count,effect-flow,effect-instance,elements,granted,items,listed-abilities,options,predicate}.mjs : the ability and its conditions
- import module/rules/{bounded-fields,environment,registry,removal,revival,snapshot,terrain,tiers,use-record}.mjs : fields, revivals, records
- import module/engine/{combat-process,attack-preflight,press-gate,budget,cooldown,skill-use,landing,shield,weak-point,overpower-save}.mjs : the machine and its gates
- import module/engine/{applier,ask,board,fields,intents,io,public-ability,public-identity,scheduler,state-history,terrain,war}.mjs : asks, writes, names
- import module/apps/chat/cards.mjs : draws the card
- late-import module/domain/geometry.mjs, module/rules/{bounded-fields,concealment,np-scale,swap}.mjs : which way one turns, what breaks a field
- late-import module/engine/{attack-riders,auto-counter,bug-space,channel,command-spells,concealment,declaration-window,defeat-card,dimension,disguise}.mjs : each at its own step
- late-import module/engine/{feigned-defeat,fields,follow-up,form-range,held-object,intel,legion,master-guard,movement-hooks,optional-costs,platforms}.mjs : each at its own step
- late-import module/engine/{public-identity,schedule,skill-use,stance,stolen-skills,substitution,teaching}.mjs : each at its own step
