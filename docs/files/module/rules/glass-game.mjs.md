---
file: module/rules/glass-game.mjs
sha: 8ac96c7141f437e1
runs: pure (layer rules)
---
# module/rules/glass-game.mjs

The clock of Nursery Rhyme's Queen's Glass Game, and whom its rewind reaches.

## Does

The clock counts the Turn ends at which an enemy stands within 3 panels of her, and fires at three Rounds of them. A Round's end
with no enemy there sets it to 0; a Turn's end with none only holds it. The recorded past is kept either way. Everybody within
3 is caught, not enemies alone.

## Holds

- `glassGameClock(clock, ring, {turnsPerRound, roundEnd})` : `{ticks, fires, reason, clearsHistory}`.
- `glassGameTargets(self, units, includesSelf)` : ids. `GLASS_GAME_RADIUS` : 3.

## Connects

- import module/domain/geometry.mjs : the distance
