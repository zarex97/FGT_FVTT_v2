---
file: module/rules/phase-chance.mjs
sha: 5c865081d7c38dfb
runs: pure (layer rules)
---
# module/rules/phase-chance.mjs

The percent chance that a Skill's phase happens, which may grow with each earlier use or change with a condition.

## Does

Adds the base, each modifier whose predicate holds for the user, and a step for each earlier use; then keeps it between 0 and
the phase's own ceiling, 100 if it states none.

## Holds

- `phaseChance(chance, priorUses, options)` : `chance` is a number or `{value, perPriorUse, max, modifiers}`.

## Connects

- import module/rules/predicate.mjs : tests a modifier's condition
