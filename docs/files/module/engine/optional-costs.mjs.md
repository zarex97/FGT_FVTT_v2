---
file: module/engine/optional-costs.mjs
sha: e1fdd12055d64b01
runs: client (the GM's)
---
# module/engine/optional-costs.mjs

Offers a Unit's player a spend at a moment of a fight, and gives what it buys.

## Does

No answer is a no. It asks once in a Combat Phase, or once a Process at a Damage Step. The player may choose the amount where the rule says so. What
is bought lands as any effect. A public card then says who spent what, with the ability by its real name and in English.

## Holds

- `offerOptionalCosts({unitIds, timing, groupId, scope, options})` : what was taken. `clearOptionalCostOffers(groupId)`.

## Connects

- import module/engine/board.mjs, module/domain/resources.mjs : the Unit and its pools
- import module/rules/predicate.mjs, module/rules/effect-flow.mjs, module/engine/landing.mjs : does it apply, and what it buys
- import module/engine/ask.mjs, module/engine/public-identity.mjs, module/engine/intents.mjs, module/engine/applier.mjs : asks, names, writes
