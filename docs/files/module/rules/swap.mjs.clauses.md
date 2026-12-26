# File Clauses: module/rules/swap.mjs

- F1 @ `swapPlan` : Two of one panel trade.
  - run `(({ mover, partner }) => [mover, partner])(swapPlan({ id: "a", panel: { i: 0, j: 0 } }, { id: "b", panel: { i: 2, j: 2 } }, {}))` = `[{ i: 2, j: 2 }, { i: 0, j: 0 }]`
- F2 @ `swapPlan` : A Unit off the board trades with nobody.
  - run `swapPlan({ id: "a" }, { id: "b", panel: { i: 0, j: 0 } }, {})` = `null`
