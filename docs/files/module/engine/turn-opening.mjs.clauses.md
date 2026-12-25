# File Clauses: module/engine/turn-opening.mjs

- F1 @ `openTurn` : The pools are filled before the mark goes.
  - before `await budget.reset(combat, factionId)` `combat.setFlag("fgt", OPENING, false)`
