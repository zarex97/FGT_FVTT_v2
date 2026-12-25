---
file: module/documents/combat.mjs
sha: bc136fe917119339
runs: browser
---
# module/documents/combat.mjs

`FGTCombat`: a War whose turns belong to Factions, in an order rolled each Round.

## Does

- **Combatants are Factions.** `addFaction`, `syncFactions` and `addGM` make them. A War with none refuses to start.
- **Order**: `rollTurnOrder` rolls 1d100 for each Faction, rolls ties again among the tied alone, and puts the GM's slot
  last. It applies the Delays declared after a Turn was taken in the last Round, then clears them key by key, because an
  update merges an object.
- **Delay** (`delayFaction`): a Faction still to come moves back at once, and the Delay is spent. One that is acting or has
  acted keeps it for the next Round.
- **Drawing the order again** (`_onUpdate`), on every client: at the first Turn, or later only when the one acting keeps its
  place, since `turn` is an index and a new sort would hand the Turn to somebody else.
- **End Turn** (`nextTurn`): on a GM's client it is Foundry's. A player's is a word sent to the GM; the Turn ends when every
  player there of the Faction has given it.
- **`_preUpdate`** marks a Turn that moves as opening, in the same update, until its boundary has run.

## Holds

- `FGTCombat` : and `globalTurn` (the Tick), `turnsPerRound` (the War's ◈), `actingFactionId`, `gmFactionId`,
  `factionCombatants`, `turnPosition` (which Turn of the Round, not the Tick), `markTurnTaken`.

## Connects

- import module/engine/turn-order.mjs : the pure half: resolving, delaying, whose Turn
- late-import module/engine/turn-order.mjs : `breakTie`
- import module/engine/board.mjs : this War's Factions
- import module/engine/war.mjs : the War's length of a Round, and the name of the opening flag
- late-import module/net/socket.mjs, module/engine/end-turn.mjs : a player's End Turn
- ask @operation endTurn : to the GM of the War
- emit @hook fgtTurnOrderChanged : after a Delay
