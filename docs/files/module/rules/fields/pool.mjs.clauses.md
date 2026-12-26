# File Clauses: module/rules/fields/pool.mjs

- F1 @ `splitPool` : A choice above the pool gets the whole pool.
  - run `splitPool(50, [{ unitId: "a" }, { unitId: "b" }], 80)` = `[{ unitId: "a", amount: 50 }]`
- F2 @ `distributePool` : The odd point goes to the first.
  - run `distributePool(5, [{ unitId: "a" }, { unitId: "b" }])` = `[{ unitId: "a", amount: 3 }, { unitId: "b", amount: 2 }]`
