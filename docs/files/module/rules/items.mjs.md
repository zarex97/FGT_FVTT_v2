---
file: module/rules/items.mjs
sha: 262e999fdd97ecf7
runs: client (reads the effect registry)
---
# module/rules/items.mjs

Items: passing, picking up, using. And the thirty-three requirements an ability may state.

## Does

An Item may not be passed on unless it says so. Whoever obtains one goes through `acquisitionTarget`: a Unit may be barred, may hold
none, or may hand it to its Master within 2 panels. A requirement gives yes or no; one that is not known, and a predicate with nothing to
test it, refuse. A refusal names one thing, by name. `any` and `excludeSelf` narrow which abilities a cooldown gate asks.

## Holds

- `canTransferItem(item, from, to, ctx)`, `transferItem(item, from, to, count)`, `consumeItem(item, unit)`, `ITEM_REDIRECT_RANGE` : 2.
- `acquisitionTarget(unit, board, item)` : `{ok, unitId, redirected}`. `itemPickupIntents(unit, board)` : all Items on its panel.
- `REQUIREMENT_KINDS`, `SELF_REQUIREMENTS` : those a Unit answers alone. `meetsRequirement(req, ctx)`, `meetsRequirements(requirements, ctx)` : `{ok, reason, detail}`.
- `categoriesOf(unit)`, `categoryRankOf(unit, category)` : Skills that count as others. `restoredSince(unit, ability, fraction)`, `isCooling(ability, unit)`.

## Connects

- import module/domain/geometry.mjs, module/domain/rank.mjs, module/domain/health.mjs, module/domain/resources.mjs : reach, Ranks, Health, pool names
- import module/rules/platforms.mjs, module/rules/stance.mjs, module/rules/environment.mjs : where and how it stands
- import module/rules/registry.mjs : an effect's name
