---
file: module/rules/periodic.mjs
sha: 9cfbcccaac86b740
runs: pure (layer rules)
---
# module/rules/periodic.mjs

The damage an effect does over time, read from its own definition, and whether it is due at this Turn's end.

## Does

`amount` is the tick at stage 1; `scaling` says how it grows: `flat`, `perStage`, `doubling`. `percentOfCurrent` takes a share of
the bearer's Health instead. `every` counts from the Turn the effect landed on, which ticks first.

## Holds

- `periodicOf(def)` : `{when, amount(instance, unit), actedOnly, healConversion, every, ownTurnOnly}`, or null when it is no damage.
- `periodicDue(spec, instance, tick, turnsPerRound)`.
- `PERIODIC_KEYS`, `PERIODIC_WHEN`, `PERIODIC_SCALINGS` : what content may write; the validator refuses the rest.

## Connects

- import module/domain/tick.mjs : reads `every`
