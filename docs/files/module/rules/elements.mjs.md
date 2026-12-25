---
file: module/rules/elements.mjs
sha: 5cbc206dbac822f3
runs: pure (layer rules); used by the tools
---
# module/rules/elements.mjs

Runs the rule elements of a sheet: one small function for each of 91 keys, each putting its result in a named list.

## Does

`collectContributions` walks the abilities, sorts their elements, and runs those whose predicate holds. A predicate about the target, the attack or
the board cannot be answered here, so it travels with the result. An unknown key, and a Count that cannot be read, are noted in `unhandled`
and cost only themselves. A value may be a number, a table by Rank, or an `@` path, scaled by a Count and cut to `max`. A Mode's `activeRules` count only
while it is on. `OfferAbilityUse`, `ReplaceAbility`, `Disguise`, `EffectVisibility`, `WeakPoint` and `TargetingModifier` put down results nothing reads.

## Holds

- `EXECUTORS`, `handledKeys()`, `empty()` : the lists. `collectContributions(abilities, ctx)`.
- `resolveValue(el, rank, ctx, field)`, `normalizeHandler(el, ctx)` : an event handler in the form the scheduler hears.
- `DEFERRED_PREFIXES`, `deferredPredicate(predicate, force)` : what must wait. `CUT_KINDS`, `EFFECT_INSTANCE` : the hidden mark of the effect it came from.
- `abilityRankShifts(abilities, predicateCtx)`, `rankWithShifts(ability, entries)`.

## Connects

- import module/domain/tables.mjs, module/domain/rank.mjs : values by Rank
- import module/rules/predicate.mjs, module/rules/count.mjs, module/rules/ordering.mjs : conditions, Counts, order
