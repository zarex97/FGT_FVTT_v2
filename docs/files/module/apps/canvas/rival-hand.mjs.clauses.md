# File Clauses: module/apps/canvas/rival-hand.mjs

- F1 @ `isRivalHand` : A GM is nobody's rival.
  - run `[isRivalHand({ id: "a", isGM: true }, { id: "b" }), isRivalHand({ id: "a" }, { id: "a" })]` = `[false, false]`
- F2 @ `registerRivalHand` : Five ways in are closed.
  - has `drawCursor(` `updateCursor(` `updateRuler(` `handlePing(` `_updatePlannedMovements(` `_onUpdateTokenTargets(`
