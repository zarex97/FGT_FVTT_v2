---
file: module/rules/damage/dice-count.mjs
sha: 7d8ba9cc589e0b1a
runs: pure (layer rules)
---
# module/rules/damage/dice-count.mjs

Damage by dice counted over a threshold: Nemo's Quickfire.

## Does

The threshold is a base and modifiers with a predicate each. Every modifier is reported, also one that did not apply, so a player
can see why the number was what it was. It is not held within any bounds. A die equal to it counts.

## Holds

- `thresholdFor(spec, ctx)` : `{threshold, applied}`. `damageFromDice(spec, rolls, threshold)` : `{successes, total}`.
- `thresholdModifiers(result, ctx, explain)` : for the roll log, 0 for one that did not apply.

## Connects

- import module/rules/predicate.mjs : tests each modifier
