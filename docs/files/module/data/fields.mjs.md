---
file: module/data/fields.mjs
sha: b64ed653cabfa845
runs: browser; the test world loads Foundry's data layer for it
---
# module/data/fields.mjs

Two fields that must parse, a Rank and a span of time, and the `{value, max}` pair.

## Does

A bad Rank or span is refused when it is written, with a line that says why, and not three Turns later inside a rule. Both
are stored as they were authored; a span is resolved when it is read, by the War's length of a Round.

## Holds

- `RankField` : null, empty and `-` mean unranked. `TickField` : null and empty mean none.
- `resourceField(initial)` : whole numbers, either may be null.

## Connects

- import module/domain/rank.mjs : `Rank.parse` decides
- import module/domain/tick.mjs : `parseTick` decides
