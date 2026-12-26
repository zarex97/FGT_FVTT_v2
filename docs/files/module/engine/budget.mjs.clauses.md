# File Clauses: module/engine/budget.mjs

- F1 @ `affordable` : The first Round's ban holds outside one's own Turn too.
  - before `reason: FIRST_ROUND_REASON` `if (attackOutsideOwnTurn(combat, unit, action)) return`
- F2 @ `spend` : An Attack outside the own Turn writes nothing.
  - before `if (attackOutsideOwnTurn(combat, unit, action)) return` `await write(`
