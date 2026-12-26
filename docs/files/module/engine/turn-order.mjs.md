---
file: module/engine/turn-order.mjs
sha: 70fc8996c01177d2
runs: pure; used by the War's document
---
# module/engine/turn-order.mjs

Who plays when in a Round.

## Does

The highest roll goes first, ties are rolled again among those tied alone, and the GM is always last. A Delay moves a side so many places later
among those still to play, once; one who has played keeps it for the next Round.

## Holds

- `resolveTurnOrder(entries, {gmId})` : `{order, contested}`. `breakTie(order, rerolls)`, `factionOfCombatant(combatant)` : null for the GM's slot.
- `computeTurnOrder(baseOrder, delays, takenThisRound, gmId)`, `applyDelay(order, factionId, by, frozen, gmId)`, `carryDelaysForward(delays, takenThisRound)`.

## Connects

None.
