---
file: module/rules/difficulty.mjs
sha: 637a7d19da7c26e0
runs: pure (layer rules)
---
# module/rules/difficulty.mjs

What the War's difficulty takes out: damage modifiers at Beginner, the Luck Check at Beginner and Intermediate.

## Does

Expert and Lunatic take nothing out. An unknown level counts as Expert, since a missing rule is not seen and an extra one is.
Lunatic's own clause, two Civilians always on the board, is `civiliansNeeded` in `environment.mjs`, which nothing calls.

## Holds

- `NO_DAMAGE_MODIFIERS`, `NO_LUCK_CHECK` : the levels. `damageModifiersApply(level)`, `luckChecksApply(level)`.

## Connects

None.
