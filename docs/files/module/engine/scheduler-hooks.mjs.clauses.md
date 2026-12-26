# File Clauses: module/engine/scheduler-hooks.mjs

- F1 @ `runBoundary` : The Turn's end, the clock, the Turn's start.
  - before `scheduler.endTurn(board, ctx)` `"system.globalTurn": nextTick`
  - before `"system.globalTurn": nextTick` `scheduler.beginTurn(startingBoard`
- F2 @ `runBoundary` : An extension is offered before anything ends.
  - before `await offerEffectExtensions(` `scheduler.endTurn(board, ctx)`
- F3 @ `claimBoundary` : The claim is written, waited for, and read back.
  - before `await combat.update({ "system.scheduleClaim"` `SETTLE_MS`
- F4 @ `advanceGrail` : A War is won once.
  - before `combat.getFlag?.("fgt", "victory")` `Hooks.callAll("fgtVictory"`
