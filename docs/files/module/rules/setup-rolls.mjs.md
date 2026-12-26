---
file: module/rules/setup-rolls.mjs
sha: 4f02878cca69e5df
runs: pure (layer rules)
---
# module/rules/setup-rolls.mjs

What must be rolled when a Servant or a Master enters a War, and what the rolls make.

## Does

A plan is a list of lines, each with a base and perhaps a die, so the dialog can show and reroll each one. The caller rolls. A Servant
rolls no Health; a Master does, 250 plus or minus 2d100. A line may take its value from another (`derivedFrom`). A line nobody rolled
keeps its base and says `unrolled`. The rolls come before any grant.

## Holds

- `needsSetupRolls(sheet, ruleset)`, `plansFor(ruleset)` : an unknown ruleset is Advanced.
- `servantSetupPlan(sheet)`, `masterSetupPlan(sheet, {mode})` : modes `essences`, `coinFlip`, `rankless`.
- `resolveSetupPlan(plan, rolls, signs)` : the lines with their `value`. `summonItemsGranted(lines)`.
- `summonPlan(args)` : the steps in order. `baseAttackAdjustment(grantedSteps)` : 10 per step of STR or MAG. `baseAttackFor` : from the domain.

## Connects

- reexport module/domain/base-attack.mjs : `baseAttackFor`
- import module/domain/rank.mjs, module/domain/tables.mjs, module/domain/health.mjs : Ranks, base Agility and Luck, Max Health
- import module/rules/setup-rolls-normal.mjs : the Normal plans
- import module/rules/summon-grants.mjs : abilities that come on a coin
