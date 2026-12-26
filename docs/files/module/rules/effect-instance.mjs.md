---
file: module/rules/effect-instance.mjs
sha: 67a116d4a198921c
runs: pure (layer rules)
---
# module/rules/effect-instance.mjs

The one reader of an Effect a Unit carries: polarity, magnitude, time, and what it pushes off the board.

## Does

Polarity is settled at the landing: the apply entry's word first, then the definition's word for the relation, then the
definition's own. Magnitude may fall by the turn (`decay.steps`) or by an event (`decay.by`). A paused Turn moves the expiry one
Tick on, so it stays an absolute Tick.

## Holds

- `POLARITIES`, `landedPolarity(def, ctx)`, `landedDefinition(def, ctx)`, `polarityOf(instance, def)`.
- `magnitudeOf(instance, def, {tick, turnsPerRound})` : never below 0.
- `advance(instance, def, {options, paused})` : `{extend: 1}` or `{}`.
- `admit(def, {target, board, defOf})` : the instances a `boardUnique` landing removes, on any Unit.

## Connects

- import module/rules/predicate.mjs : tests `pausedWhile`
