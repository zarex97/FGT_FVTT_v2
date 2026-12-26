---
file: module/engine/legion.mjs
sha: f9c59e5a7acb8f31
runs: client (the GM's)
---
# module/engine/legion.mjs

Hundred-Faced Hassan's hundred bodies: the count, the bodies on the board, and what each costs.

## Does

The count is on the Master. A body in reserve is only a number; one on the board is an actor of its own, numbered as it comes. From Round 2 the
Master may put more out. All share one clock for each name, kept even while none stands. A price in bodies comes from the reserve first.

## Holds

- `poolOf(body)`, `poolByKey(key)`, `livingBodies(key)`, `syncMembers(key, extra)`, `startLegion(servant, master, opening)`, `offerLegionDeploys(round)`, `deployBodies(key, panels)`.
- `survivesBody(actor)`, `bodyFell(actor)`, `payLegionPrice(user, formula, source)`, `exhaustLegion(last)`.

## Connects

- import module/rules/linked-group.mjs : how many, where, how a price splits
- import module/engine/{ask,board,game-log,io,public-identity}.mjs : asks, the Units, the log, the writes, names
