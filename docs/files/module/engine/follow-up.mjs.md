---
file: module/engine/follow-up.mjs
sha: 00bc06af69f4d25b
runs: client (a GM's)
---
# module/engine/follow-up.mjs

Offers the second Attack that Bab-ilu's passive allows after a single-target one.

## Does

It waits until every Process of the first Attack is over, and asks once. The player may stay, or stand next to the defender, or pass. The second
Attack costs nothing and earns no third. If the first was Blocked it must be Blocked; if it was Evaded, it may not simply be taken.

## Holds

- `lockedReactions(first)` : what is forbidden. `offerFollowUp(state, {rollOptions, resolveAttack})`.

## Connects

- import module/engine/board.mjs, module/engine/io.mjs, module/engine/combat-process.mjs : the Units, the token, the other Processes
- import module/rules/predicate.mjs, module/rules/relations.mjs, module/rules/movement.mjs, module/domain/geometry.mjs : does it apply, and where he may stand
- import module/engine/ask.mjs, module/engine/public-identity.mjs : asks, and names
