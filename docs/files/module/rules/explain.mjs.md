---
file: module/rules/explain.mjs
sha: 5156df7ff2d3909a
runs: client (reads the effect registry)
---
# module/rules/explain.mjs

Turns the result of the damage pipeline into rows a card can show.

## Does

A stage that changed nothing still gets a row, marked `—`. An adjustment made after the pipeline has a label and no number. Percents
are shown as percents for the sources in `PERCENT_SOURCES`. An effect's id becomes its name. The headline gives the total and the
flags a reader needs: what negated it, the Shield, the Injury Roll, and both coins.

## Holds

- `STAGE_LABELS` : by stage number. `BETWEEN_LABELS` : stage 4.5.
- `explainDamage(result, opts)` : `{rows, summary}`. `summarize(result)`.
- `overpowerText(flip)`, `underpowerText(flip)` : a line, or null. `explainRankComparison(a, b, outcome)`, `explainNotApplied(considered, cap)`.

## Connects

- import module/rules/damage/pipeline.mjs : the stages' names
- import module/rules/registry.mjs : effect names
