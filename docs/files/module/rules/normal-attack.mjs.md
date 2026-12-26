---
file: module/rules/normal-attack.mjs
sha: 42c7e211ff7dff3e
runs: pure (layer rules)
---
# module/rules/normal-attack.mjs

What a Normal Attack is made of, at a distance.

## Does

Most sheets give one component. `rangeBanded` picks a band by distance, the one that starts furthest out when several fit, and a
band may change sources, component, element, delivery and Magic Resistance. An unknown distance reads the flat spec. A mount that
replaces the rider's Normal Attack gives the whole spec, with `unit: "mount"`. Shares a buff adds come last.

## Holds

- `normalAttackAt(unit, range, {platform})` : `{sources, component, element, ignoresMagicResistance, attackRank, conditionalMultipliers, delivery}`,
  with `elementFraction` on the flat spec alone, and `magicResistanceFactor` when a share sets it.

## Connects

None.
