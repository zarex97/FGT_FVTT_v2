---
file: module/rules/use-failure.mjs
sha: bb7cc458d2c5d48b
runs: pure (layer rules)
---
# module/rules/use-failure.mjs

Which chance to fail a use rolls against, and what a failure does afterwards.

## Does

Of the bearer's `UseFailure` rules that name this ability, by `self`, by class or by content id, the highest chance counts. A
`chanceWhen` that holds replaces the plain chance. The roll itself is `rollUseFailure` in `module/engine/skill-use.mjs`.

## Holds

- `failureFor(ability, unit, options)` : `{chance, then, source}` or null.
- `FAILURE_THEN` : `lockThisTurn`, `endActions`. `FAILURE_CLASSES` : `np`, `skill`, `spell`.

## Connects

- import module/rules/predicate.mjs : tests `chanceWhen`
- import module/rules/costs.mjs : the classes a use belongs to
