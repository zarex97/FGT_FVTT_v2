---
file: module/rules/injury.mjs
sha: b188a5d28034db78
runs: pure (layer rules)
---
# module/rules/injury.mjs

Whether a hit calls for an Injury Roll, and the total when several hits share one.

## Does

The roll falls away, in this order, for a defeated Unit, no damage, damage that did not pass the threshold, a Unit hurt by Noble
Phantasms only, and a Light Wound. The threshold is the pipeline's own flag: some damage does not count toward it. For hits that
share one roll, one that ended without damage counts as 0, and one still before its Damage Step is waited for.

## Holds

- `injuryCheck({exceededThreshold, damage, healthAfter, defender, isNP, lightWound})` : `{roll, reason}`.
- `injuryTotalsOf(siblings)` : `{total, counted, pending}`. `INJURY_STAT` : Agility. `BEFORE_DAMAGE_STATES`.

## Connects

None.
