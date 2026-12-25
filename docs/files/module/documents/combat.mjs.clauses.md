# File Clauses: module/documents/combat.mjs

- F1 @ `FGTCombat._sortCombatants` : Foundry calls it with no `this`, so the order is read from the combatants' War.
  - has `(a?.parent ?? b?.parent)?.system?.turnOrder`
  - lacks `this.system?.`
- F2 @ `FGTCombat.nextTurn` : A player's press never moves the Turn itself.
  - before `if (game.user.isGM) return super.nextTurn();` `FGTSocket.request("endTurn"`
- F3 @ `FGTCombat.rollTurnOrder` : A stored Delay is deleted by its key.
  - has `system.delays.-=${id}`
- F4 @ `FGTCombat.rollTurnOrder` : Ties are rolled again at most ten times.
  - has `attempt < 10`
- F5 @ `FGTCombat._onUpdate` : In the middle of a Round only an order that leaves the acting Faction in place is drawn.
  - has `if ((this.turn ?? 0) !== 0 && !this.#keepsActing()) return;`
- F6 @ `FGTCombat._preUpdate` : An update that runs no boundary opens no Turn.
  - has `options.turnEvents !== false`
- F7 @ `FGTCombat.startCombat` : A War with no Faction does not start, and says why.
  - before `this.factionCombatants.length === 0` `await super.startCombat()` `await this.rollTurnOrder()`
