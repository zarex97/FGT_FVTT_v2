---
file: module/engine/command-spells.mjs
sha: 73b089319047aff5
runs: client (the GM's writes)
---
# module/engine/command-spells.mjs

Offers and spends Command Spells, and the one use of a Master's Essence.

## Does

Only what can be used is offered. It is checked again, then paid, then done; a teleport with nowhere to land is refused before it is paid. Bought on
a card it changes that Combat Process, and an escape reaches the other Processes of the same area attack. Bought on one's own Turn it posts a card.
An effect it does not know is logged.

## Holds

- `offerCommands({masterId, window, context})`, `whyNoCommand(spec)`, `catalogueOf(masterId)`, `liveServantsOf(masterId, board)`, `processOffers(state, board)`, `mastersAsked(state, message)`.
- `teleportDestinations(masterId, commandId, servantId)`, `spendCommandSpell({masterId, commandId, window, messageId, context})` : `{ok, cost}` or a reason.

## Connects

- import module/rules/{command-spells,cs-registry,effect-instance}.mjs, module/domain/tick.mjs : which, what they do
- import module/engine/{applier,board,combat-process,cooldown,intents,public-ability,war}.mjs : the Process, the writes
- late-import module/engine/{attack,declaration-window,intel,public-identity,skill-use}.mjs : goes on with the attack, notes the act, names, a command's own phases
