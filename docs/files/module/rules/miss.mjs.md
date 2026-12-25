---
file: module/rules/miss.mjs
sha: a7a492a1a886cbdf
runs: pure (layer rules)
---
# module/rules/miss.mjs

Whether an attack misses before anyone reacts, and whether it can have any effect at all.

## Does

A Miss is no Evade: nobody answers it. Drowning is read first and always counts 80. Then Blind: a scoped `miss` suppression or an
active Eye of the Mind makes it 0, Clairvoyance makes it 40, else 80. The steps are in order and never added up.

## Holds

- `MISS_SOURCES`, `PLAIN_MISS`. `missChance(attacker, options)` : 0 to 100. `missSourceOf(attacker)`.
- `chanceFromDistance(perPanel, distance)` : a chance per panel; 0 when the distance is not known.
- `nullifiedBy(defender, attacker, attack)` : the defender's `attackNullifiers` entry that applies, or null. It measures anchor to anchor.

## Connects

- import module/rules/predicate.mjs : tests a suppression
