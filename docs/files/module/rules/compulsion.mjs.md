---
file: module/rules/compulsion.mjs
sha: e063738152897d44
runs: pure (layer rules)
---
# module/rules/compulsion.mjs

Whom a Unit is forced to Attack: Hatred, Decoy, and the nearest Unit.

## Does

It holds while someone stands near, so it is settled anew with each board. A Unit's own rules name targets by reach, relation and
predicate; `nearest` ones ignore reach. A Decoy pulls the other way: it binds enemies within the larger of its radius and their Range.
Distances are footprint to footprint. A tie for the nearest is drawn from the Turn and the ids, so every client draws the same.
Nobody compels itself, and a defeated Unit compels nobody.

## Holds

- `annotateCompulsions(units, board)` : writes `unit.compulsions` and `unit.decoy`.
- `nearestUnits(unit, units, {count, seed, range})` : ids. `compelledTargetsOf(unit)`, `pursuitOf(unit)`.
- `compulsionNarrowing(unit, {isAttack, area})` : `{narrow, include}`; the first limits the choice, the second must be inside the area.

## Connects

- import module/domain/geometry.mjs : footprints and distances
- import module/rules/predicate.mjs : tests the target
- import module/rules/options.mjs : the options it is tested on
