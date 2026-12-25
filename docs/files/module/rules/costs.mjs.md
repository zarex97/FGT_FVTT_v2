---
file: module/rules/costs.mjs
sha: 5bf0ddf549ff8b60
runs: pure (layer rules)
---
# module/rules/costs.mjs

May this ability be used now, why not, and what does it cost.

## Does

`canUseAbility` is the one gate: the bar, the sheet and the engine all ask it. It gives the first refusal, from what no wait can mend to
what a player can change, the price last. A Noble Phantasm costs its Master Health by Rank; a Free Servant pays Sustainability, or its
own Health twice over when it has no clock. An ability's own cost may take the place of another. Health must stay above the price.

## Holds

- `npCost(args)`, `npCostAt({rank, unit, master, turnsPerRound})`, `additionalCostsFor(args)` : `{kind, amount, unitId}`.
- `canUseAbility(args)` : `{ok, reason, detail, cost, overCooldown}`. `availableInThisWar(ability, unit)`.
- `resolveCosts(costs, {payer})` : `{charged, superseded}`. `masterCostFactor(unit)`.
- `useClassesOf(ability)` : what a Seal must name; no ability is an `attack`. `isSpellAbility(ability)`, `categoryLimitFor(ability, unit)`.

## Connects

- import module/domain/tables.mjs, module/domain/rank.mjs, module/domain/health.mjs : the prices, and who can pay
- import module/rules/np-gate.mjs, module/rules/windows.mjs, module/rules/items.mjs, module/rules/budget.mjs : Round, moment, requirements, Seals
- import module/rules/concealment.mjs, module/rules/untouchable.mjs, module/rules/mag-seal.mjs, module/rules/compulsion.mjs, module/rules/granted.mjs, module/rules/platforms.mjs : states that forbid
- import module/rules/count.mjs, module/rules/options.mjs, module/rules/predicate.mjs : amounts and conditions
- import module/rules/master-rank.mjs, module/rules/cs-namespacing.mjs : which price, and Command Spells left
