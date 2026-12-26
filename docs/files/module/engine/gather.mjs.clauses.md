# File Clauses: module/engine/gather.mjs

- F1 @ `gather` : The price is asked before anything is written, and paid after.
  - before `budget.affordable(combat, unit, "gather")` `await applyWorldIntents(` `await budget.spend({ combat, unit, action: "gather" })`
