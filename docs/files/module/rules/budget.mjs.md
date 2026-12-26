---
file: module/rules/budget.mjs
sha: b2b5722869c52f8e
runs: client (reads the effect registry, and one text)
---
# module/rules/budget.mjs

What a side may do in its Turn: four pools, limits for each Unit, what stops a Unit, and what it owes before the Turn may end.

## Does

Four Servants and three Masters may Move, two Servants may Attack, Masters without a limit. A Skill draws on the Move pool, once for
each Unit. Weights are counted in sixtieths, so halves, thirds and fifths add up. A platform, and a summon that does not count, draw on none. `canConsume`
gives the first refusal; `consume` gives a new budget and writes nothing. A Turn may not end while a compulsion or a choice is owed.

## Holds

- `BUDGET_PARTS` : 60. `poolParts(p)` : also reads an older budget in halves. `costParts(unit)`, `DEFAULT_MAXIMA`, `emptyBudget(maxima)`.
- `PREVENT_ALL`, `PREVENTS`, `PREVENTS_FOR(id)`, `preventedBy(unit, action, opts)` : `{prevented, by}`, `preventerName(by, effectName)`.
- `ACTION_KINDS`, `ATTACK_ACTIONS`, `LABELS`, `budgetActionFor(kind)`, `poolFor(unit, action)`, `mayMoveAfterAttack(state, unit)`.
- `canConsume(budget, unit, action, opts)` : `{ok, reason, pool, free, repeat}`. `consume(...)` : `{ok, reason, budget}`. `summarize(budget)` : for the HUD.
- `unmetCompulsions(units, board)`, `copyPicksOwed(units)`, `openingChoicesOwed(units)`, `canEndTurn(units, board)`.

## Connects

- import module/rules/compulsion.mjs, module/rules/control.mjs : who is driven, and whom the GM drives
- import module/rules/granted.mjs, module/rules/linked-group.mjs : Double Move, and weights
- import module/rules/registry.mjs, module/rules/identity.mjs : names in a refusal
