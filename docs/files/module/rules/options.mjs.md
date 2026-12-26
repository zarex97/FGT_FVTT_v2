---
file: module/rules/options.mjs
sha: 890ed1393fa97d5b
runs: pure (layer rules)
---
# module/rules/options.mjs

Makes the option strings that every predicate is tested on: the facts of a Unit, of the one it meets, and of the attack.

## Does

Facts of the Unit that asks begin with `self:`, of the other with `target:`, then `attack:` and `war:`. Without an attack there are no
`attack:` options at all. What a sheet asks as "at least" is given as a ladder, one option for each step met. A Rank with `+` or `-` is
read at its letter. A Unit with no Parameters gets a die face that is always the same for its id.

## Holds

- `rollOptionsFor({attacker, defender, attack, withoutModeHeld})` : a Set. `ownerOptionsOf(unit)` : `self:` and `war:` alone.
- `attributesNamed(predicate, side)`, `antiAttributesOf(m)` : what a modifier is "Anti-".
- `isEmittableOption(option)` : could it ever be in the set. `MAX_RANGE_OPTION` : 12.

## Connects

- import module/rules/facets.mjs : the shapes an option may have
- import module/domain/enums.mjs, module/domain/health.mjs, module/domain/rank.mjs, module/domain/geometry.mjs : Classes, Health, Ranks, distance
- import module/rules/count.mjs, module/rules/items.mjs, module/rules/modes.mjs, module/rules/stance.mjs : Parameters met, categories, held Modes, stance
- import module/rules/unit-groups.mjs, module/rules/named-units.mjs, module/rules/np-scale.mjs, module/rules/delivery.mjs : groups, True Names, scale, delivery
- import module/rules/predicate.mjs, module/rules/damage/pipeline.mjs : what a predicate names, and what counts as a Noble Phantasm
