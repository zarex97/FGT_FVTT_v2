---
file: module/rules/cooldown-riders.mjs
sha: a0102137a706d6f7
runs: pure (layer rules)
---
# module/rules/cooldown-riders.mjs

Splits a cooldown phase on an attack: changes on the target run for each defender, changes on the caster once.

## Does

An area attack has one Combat Process for each defender. A change with `unit: target` belongs in each; any other is the
caster's own clock and would else turn once for every Unit hit.

## Holds

- `splitCooldownRider(phase)` : `{perDefender, oncePerPhase}`.

## Connects

None.
