---
file: module/engine/press-gate.mjs
sha: cc3a69ec57f5a02a
runs: client
---
# module/engine/press-gate.mjs

Would a press of this ability be let through now? The press and every offer ask this one function.

## Does

It puts together the Unit, its Master, the Round and the options, asks the use gate, then the Turn's budget. Outside a running War there is no
budget. A free action, or one free at its window, bills none.

## Holds

- `pressGate(actor, item, opts)` : `{ok, reason, usage, budget}`. `offerable(actor, items, ctx)` : those that pass.
- `abilityKind(ability)`, `pressesAsAttack(item)` : has it a `damage` phase; no Item is a Normal Attack.

## Connects

- import module/rules/costs.mjs, module/rules/ability-use.mjs, module/rules/budget.mjs, module/rules/options.mjs, module/rules/predicate.mjs : the gate and what it reads
- import module/engine/board.mjs, module/engine/budget.mjs, module/engine/war.mjs : the board, the pools, the War
