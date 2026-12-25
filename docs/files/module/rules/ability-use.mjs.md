---
file: module/rules/ability-use.mjs
sha: c15cfdedeba9d630
runs: pure (layer rules)
---
# module/rules/ability-use.mjs

What an ability is when it is pressed: an Attack, a Mode, an active Skill, a passive, a dialog, or nothing to press.

## Does

The sheet's button and the engine both ask `classifyAbility`, so they agree. An Attack is what deals damage, or runs a Combat Process of its own.
The order matters: dialog, automatic, Mode, passive NP, Attack, active, windowed, passive. `usageSpecFor` is the ability in the form the
use gate reads; a field left out of it is a gate that does nothing.

## Holds

- `classifyAbility(item)` : `{kind, isAttack, clickable, toggles, action, ridesAsAttack}`. `dealsNoDamage(item)`, `hasChannelPhase(item)`.
- `targetSpecFor(item, range, options, attacker)`, `needsTargeting(item)`, `effectSpecsOf(phase)` : an inner `effect` wins.
- `countsAsAttack(item)`, `countsAsAct(item)`, `useBudgetKind(item)`, `usageSpecFor(ability)`.
- `reactionPlacement(args)`, `windowUseKind(item)` : `mode`, `cast` or `contribute`. `interruptedByDeclaration(targetIds, attackerId)`, `blockedThisRound(item, used)`.

## Connects

- import module/rules/count.mjs, module/rules/predicate.mjs : Counts it cannot read, and branches
- import module/rules/platforms.mjs, module/rules/form.mjs, module/rules/mag-seal.mjs : what a use raises, what a form took, MAG alone
- import module/rules/windows.mjs, module/rules/delivery.mjs : the automatic moment, and Ranged or Melee
