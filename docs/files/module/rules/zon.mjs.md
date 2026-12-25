---
file: module/rules/zon.mjs
sha: 544632234351f5fb
runs: pure (layer rules)
---
# module/rules/zon.mjs

ZON: how far from its Master a Servant may stand, and whether it stands outside.

## Does

The radius is the class base, plus the largest of the bonuses that do not stack, plus those that do, plus 1 for a High Rank
Master; a ZON the Master's sheet states is a floor. A bonus may name a stat instead of a number. A Servant without a Master is
never outside. One in reach of the zone's own partner is not outside either. Distance is anchor to anchor.

## Holds

- `ZON_BASE`, `ZON_CLASS_BONUS`, `ZON_DEFAULT_BASE`. `zonRadius(servant, master, config)`.
- `zonStatus(servant, board, config)` : `{master, zon, distance, outside}`. `masterOf(servant, board)` : by `masterId`, else by Faction.
- `annotateZon(units, board, config)` : writes `zon` on Servants, and `zonDistance`, `zonMasterId`, `outsideZon`, `masterDistance`.
- `waiveZon(units)` : a `zon` suppression puts its Unit inside.

## Connects

- import module/domain/geometry.mjs : distance
- import module/rules/master-rank.mjs : High Rank
