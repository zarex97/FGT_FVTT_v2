---
file: module/rules/preview.mjs
sha: e2f1ab4c84fe2db5
runs: pure (layer rules)
---
# module/rules/preview.mjs

The damage a placement would do, from the true pipeline run at the lowest and the highest dice.

## Does

Two runs without a Crit and two with one give exact ends. A die that subtracts is taken at its highest for the low end. A dice formula
of a form it does not know counts as 0, never as a guess.

## Holds

- `damageRange(ctx, {negation})` : `{min, max, crit, critical, certain}`. `formatRange(range)` : the text shown.
- `rollsFor(which, args)`, `formulaBounds(formula)`, `negationBounds(defender, isNP)`, `DICE_BOUNDS`.

## Connects

- import module/rules/damage/pipeline.mjs : the pipeline itself
