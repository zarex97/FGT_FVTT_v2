---
file: module/rules/weak-point.mjs
sha: 2f57ec0c8d6dd674
runs: pure (layer rules)
---
# module/rules/weak-point.mjs

A weak point an attacker may aim at: the chance of Achilles' Heel, and Prelati's Spellbook as a target.

## Does

The chance starts from the side struck, then adds or takes for Agility, range, who began, an area, the Fog of War, a Luck Check and
the ability's own aim. Each clause asked is in `breakdown`, though the Fog of War, an area and the last two only when they apply.
The side is the one stamped at the declaration (`state.cone`), else it is worked out. An object may be aimed at when the attacker's
AGI Rank is high enough and the object still stands.

## Holds

- `weakPointChance(spec, ctx)` : `{chance, breakdown, available}`, never below 0.
- `weakPointOffered(spec, ctx)` : available and above 0, the Luck Check left out. `objectAimable(spec, {defender, attacker})`.

## Connects

- import module/domain/geometry.mjs : the side and the distance
- import module/domain/rank.mjs : compares AGI Ranks
- import module/rules/identity.mjs : `sees`, for the Fog of War
- import module/rules/stance.mjs : mounted or not
