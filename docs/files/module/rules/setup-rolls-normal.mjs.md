---
file: module/rules/setup-rolls-normal.mjs
sha: d7c5cd35ee6955ef
runs: pure (layer rules)
---
# module/rules/setup-rolls-normal.mjs

What the Normal ruleset rolls for a Servant and for a Master.

## Does

It says what to roll, in the same lines as the Advanced plan, so the summon reads either. A Servant's Health is Base Health plus or
minus 10d20 by a coin; Agility 10 plus 1d10; Luck 1d20; with small figures by Class. A Master's Rank is a coin only in that mode,
and Base Attack (MAG) then follows from it.

## Holds

- `normalServantSetupPlan(sheet)`, `normalMasterSetupPlan(sheet, {mode})` : `{kind, lines}`.
- `NORMAL_AGILITY_BY_CLASS`, `NORMAL_LUCK_BY_CLASS`, `AGILITY_BASE`.

## Connects

None.
