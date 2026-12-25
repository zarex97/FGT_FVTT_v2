---
file: module/rules/np-strength.mjs
sha: b10de5e6aa197caf
runs: pure (layer rules)
---
# module/rules/np-strength.mjs

Which of a Unit's Noble Phantasms hits hardest, for the rule that cancels the strongest one.

## Does

Each is measured with the damage pipeline against a defender with nothing on it, the attack roll at its mean, no crit, and every
branch and condition at its best. So the order does not depend on the board or on a die. A tie counts as strongest, and so does a
Unit's only one. The top block, its branches and a numeric `repeat` are read; `instances` and a rolled `repeat` are not.

## Holds

- `EXPECTED_ATTACK_ROLL` : 27.5. `neutralDefender()`. `expectedDamage(ability, attacker)`.
- `rankNoblePhantasms(abilities, attacker)` : hardest first. `isStrongestNP(abilities, attacker, abilityId)` : `{strongest, ranked}`.
- `isDamagingNP(ability)`. `harmlessToSelf(ability)` : it deals no damage, so its own user is not Attacked by it.

## Connects

- import module/rules/damage/pipeline.mjs : works out the damage
- import module/rules/damage/instances.mjs : the Base Attack of a block
- import module/rules/count.mjs : a multiplier that counts
