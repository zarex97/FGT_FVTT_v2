---
file: module/rules/relationships.mjs
sha: 7534b639f41d699a
runs: pure (layer rules)
---
# module/rules/relationships.mjs

What a Master and its Servant are to each other: Overpower, Underpower, a Master's death, and the tax on several Servants.

## Does

A Servant that hits a Master may defeat it on a coin, 50, or 40 when the Master has Def Up or Dmg Cut. Invuln, Shield, Anti-Purge,
Substitution or a rule stops the coin. A Master that hits a Servant may deal half, with the same coin, helped by Atk Up or NP DmUp. When a
Master falls, its Servants go Free, their Modes lock, and at no Sustainability they are gone. No Sustainability clock (`null`) means it stays.

## Holds

- `overpowerCheck(attacker, defender)`, `resolveOverpower(args)`, `underpowerCheck(attacker, defender)`, `resolveUnderpower(args)`.
- `onMasterDefeated(servant, opts)` : descriptors. `sustainabilityCostOf(servant, npRank)`.
- `MULTI_SERVANT_COST`, `multiServantRule(ruleset)`, `actedWeight(servants)`, `multiServantTax(master, servants, settings)`, `mayOrderAnotherServant(master, servants, settings)`.

## Connects

- import module/domain/health.mjs, module/domain/rank.mjs, module/domain/tables.mjs : Health, Ranks, the cost table
- import module/domain/revisions.mjs : which Mad Enhancement is in play
- import module/rules/linked-group.mjs : twins weigh a half each
- import module/rules/effects/families.mjs : Invuln by any name
