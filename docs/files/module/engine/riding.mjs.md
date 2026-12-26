---
file: module/engine/riding.mjs
sha: daf1a92871d9884d
runs: client (the GM's); a player's client asks it
---
# module/engine/riding.mjs

A Riding Attack: moves the token along a line and attacks every enemy on it.

## Does

Every gate is asked before the token moves. The Master rides along if carried. All on the line are the targets of one attack. A ride that reaches
nobody still costs the Attack; if it was a Noble Phantasm, its price is paid and what it does to its user still happens.

## Holds

- `performRidingAttack({unitId, destination, abilityId})` : `{ok, hit, messageId}` or a reason.

## Connects

- ask @operation ridingAttack : from a player's client
- import module/rules/{movement,granted,platforms,ability-use}.mjs : the line, the grant, twins and riders of one Turn
- import module/engine/attack-preflight.mjs, module/engine/budget.mjs, module/engine/war.mjs : the gates and the price
- import module/engine/passenger-seat.mjs, module/engine/io.mjs, module/engine/board.mjs, module/engine/intents.mjs, module/engine/applier.mjs : the move and the writes
- import module/engine/public-ability.mjs : a name for the card
- late-import module/engine/attack.mjs, module/engine/skill-use.mjs, module/net/socket.mjs : the attack, the user's own phases, the question
