---
file: module/rules/master-guard.mjs
sha: a1256e2ccdf04e4a
runs: pure (layer rules)
---
# module/rules/master-guard.mjs

What a Servant does for a Master who is attacked: is attacked instead, steps in, or tries to.

## Does

A guard is a Servant of the Master within 2 panels, able to act.

1. A guard within the attack's Range: only the guard may be targeted. The targeting asks `guardsInRange`.
2. None in Range but one beside the Master: the attack goes to that guard; the nearest to the attacker, of several.
3. None beside: each that can Move may roll an Agility Check, the nearest to the Master first, and a success moves it to a free
   panel beside the Master.

## Holds

- `guardsNear(master, board)`, `guardInRange`, `guardsInRange(master, attacker, board, range)`, `GUARD_RADIUS`.
- `guardCase(master, attacker, board)` : `none`, `redirect` with an id, or `check` with an order. `guardLanding(...)` : the panel.

## Connects

- import module/domain/geometry.mjs : distance and Range
- import module/rules/relations.mjs : who guards
- import module/rules/budget.mjs : what stops a Move
