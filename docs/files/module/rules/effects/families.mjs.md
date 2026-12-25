---
file: module/rules/effects/families.mjs
sha: 8ea0f899f32ec29b
runs: pure (layer rules)
---
# module/rules/effects/families.mjs

Umbrella names for effects, such as Bind, declared by each member itself.

## Does

There is no list of members. A suppressed effect puts its bearer in no family. A family may be named after one effect:
`holdsFamily` asks for both.

## Holds

- `familiesOf(def)`, `familiesPresent(effectIds, registry)`, `holdsFamily(unit, family)`.
- `unitHasFamily(unit, family, registry)` : called by tests alone.
- `spentFirstOf(instances, family, registry)` : which counted instance a hit spends: one marked `spentFirst`, else the first.

## Connects

None.
