---
file: module/rules/targeting/facing.mjs
sha: 56bb1dcc2d883042
runs: pure (layer rules)
---
# module/rules/targeting/facing.mjs

Two questions few abilities ask, where the caster looks and what stands between, and from which side an attack comes.

## Does

There is no line of sight in the game; Medusa's Mystic Eyes asks for it by its own flags. A Civilian and a defeated Unit block
nothing. An attack's cone is read when it is declared, before the defender turns, and changes a single-target Evade: +1 from a
side, +2 from behind.

## Holds

- `facingAllows(caster, target)`, `pathClear(caster, target, board)`, `attackCone(defender, attacker)`.
- `directionalEvade(cone, isAoE)` : `{source, value}` or null.

## Connects

- import module/domain/geometry.mjs : cones, and the panels between
