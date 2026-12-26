# File Clauses: module/engine/legion.mjs

- F1 @ `offerLegionDeploys` : Not in Round 1.
  - has `if ((round ?? 1) < 2`
- F2 @ `bodyFell` : The clocks are kept before the body is cleared.
  - before `await holdClocks(found, actor)` `.clearBody(actor.id)`
