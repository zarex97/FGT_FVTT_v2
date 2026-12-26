---
file: module/rules/movement.mjs
sha: 1407949fc14c6682
runs: pure (layer rules)
---
# module/rules/movement.mjs

Where a Unit may Move, ride, push others to, and be carried.

## Does

To walk through a panel and to stop on it are two questions. An enemy blocks both, an ally only the second. A panel next to an enemy Master is
closed while its Servant is within 2 of it. Fields may hold a Unit in or out. MOV is one sum for the whole Turn: Slow halves it, terrain comes
after. Without Double Move a Unit may Move and Attack, or Attack and Move, not Move again. A mount that takes over its rider's Move is what is judged.
A Riding Attack is a straight line and hits every enemy on it. A knockback is planned whole before anything is written.

## Holds

- `IGNORES_BLOCKING`, `STOPS_ON_OCCUPIED`, `OBJECT_KINDS`, `RIDE_SPEC`, `RIDING_DIRECTIONS`.
- `effectiveMov(unit)`, `remainingMovement(unit)`, `segmentCheck(unit)` : a reason or null. `moverFor(unit, board)`.
- `validatePath(path, unit, board)` : `{ok, reasons, cost}`, every reason. `gateMovement(path, unit, board, opts)` : the same for the mount too. `planMovement(unit, board)`.
- `canPassThrough(panel, unit, board, opts)`, `canStopOn(panel, unit, board)`, `inEnemyMasterProtection(panel, unit, board)`.
- `pursuitVerdict`, `hatredVerdict`, `decoyVerdict` : `(unit, path, board)`; must a Move close in. `stepsBetween(from, to)`.
- `ridingAttackPath(unit, destination, board, opts)`, `ridingRefusal(unit, board)`, `ridingDestinations(unit, board, opts)`, `ridesDiagonally(board)`.
- `passengerDestination(from, to, master, bounds)`, `passengerLanding(servant, master, origin, destination, board)`.
- `knockbackPanel(origin, unit, board, opts)`, `knockbackPlan(mover, footprint, board, opts)`, `clearFootprintPlan(mover, footprint, dirOf, board)`, `travelShovePlan(mover, steps, board)`, `pushLevelOf(mover)`.
- `occupantsAt(panel, board, level)`, `occupantAt(panel, board, level)`.

## Connects

- import module/domain/geometry.mjs : lines, distance, what can be reached
- import module/rules/granted.mjs, module/rules/budget.mjs, module/rules/compulsion.mjs : Double Move and others, Move after an Attack, a pursuit
- import module/rules/bounded-fields.mjs, module/rules/platforms.mjs, module/rules/linked-group.mjs : fields, decks and mounts, the leash
- import module/rules/relations.mjs, module/rules/identity.mjs : who is an enemy or a guard, and public names
- import module/rules/targeting/resolve.mjs : whom a ride may hit
