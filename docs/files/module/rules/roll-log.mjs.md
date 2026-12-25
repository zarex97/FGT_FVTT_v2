---
file: module/rules/roll-log.mjs
sha: 904b82f86127bc0f
runs: pure (layer rules)
---
# module/rules/roll-log.mjs

Roll records: the die, what moved it, who may see it, and what replaced it.

## Does

A record holds `raw` and `total` both, so its sum can be checked. Records are frozen, and `append` returns a new list, since the
Process that carries them crosses the socket. A second record with the same id is dropped.

## Holds

- `record(args)`, `fromCheck(outcome, meta)` : from a check, with the table and each chance as a modifier of 0.
- `append(log, entry)`, `reroll(log, originalId, replacement, reason)` : the first roll is kept. `chainOf(log, id)` : oldest first.
- `visibleTo(log, {isGM, ownedActorIds})` : `public`, `owner`, else the GM alone.
- `renderBreakdown(r)` : lines. A modifier of 0 has no sign. `modifierDiceRecords(ctx, result, state, tick)` : the dice of damage modifiers that landed.

## Connects

None.
