---
file: module/rules/removal.mjs
sha: a5b2cba0c899a500
runs: pure (layer rules); used by the tools
---
# module/rules/removal.mjs

Whether an effect comes off when something removes it.

## Does

Unremovable effects never come off, by definition or by instance, unless `removableOnlyBy` names the remover's Rank. The bearer's
resistance guards buffs alone; an effect's own resistance guards it whatever it is. Both lower the chance, and a remover may
ignore both. The caller rolls one die per definition. What is written is named by document, so an Unremovable twin stays.

## Holds

- `removalCandidatesOf(effects, defIds, opts)`, `removalPlan(args)` : `{removed, resisted}`. `pendingRemovalRolls(args)` : what needs a die.
- `removalTargets(candidates, removed)` : document ids. `isUnremovable(def, instance, {by})`.
- `SELECTOR_KEYS`, `selectorMatches(selector, instance, def, opts)`, `removalResistOf(unit)`, `ownRemovalResist(def)`.

## Connects

- import module/domain/rank.mjs : reads the remover's Rank
- import module/rules/effect-instance.mjs : an effect's polarity
