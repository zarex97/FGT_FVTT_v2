---
file: module/rules/checks.mjs
sha: 679e74384b26f5bf
runs: pure (layer rules)
---
# module/rules/checks.mjs

Checks: Agility, Luck, Evade, a chance, a Crit. The caller rolls and this decides.

## Does

A check succeeds at or under the stat. The unfavourable table adds 4, and debuffs win when both tables are forced. A modifier that is
positive makes it harder. An Evade is asked in this order: Aim, then a permit list, Dodge, a granted success, the die. A Crit has
50 as its base; against a Noble Phantasm a modifier counts only with the figure it states for one.

## Holds

- `UNFAVOURABLE_PENALTY` : 4. `BASE_CRIT_CHANCE` : 50. `tableFor(own, opposing, forcing)`, `agilityTableAgainst(unit, attacker, plan)`.
- `checkPlan(unit, check, opts)`, `mergePlans(own, imposed)`, `pendingCheckRolls(unit, check, opts)` : what must be rolled first.
- `resolveCheck(args)`, `evade(args)`, `luckCheck(args)` : `{success, roll, total, target, table, modifiers, automatic}`.
- `chance(roll, percent)`, `applicationChance(args)`, `critChance(attacker, defender, opts)`.

## Connects

- import module/rules/predicate.mjs : a modifier's condition
