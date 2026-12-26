# File Clauses: module/engine/hgob.mjs

- F1 @ `seatingPlan` : The owner is in the middle, others next to it.
  - run `seatingPlan({ i: 0, j: 0 }, { w: 3, h: 3 }, ["a", "b"])` = `[{ unitId: "a", panel: { i: 1, j: 1 } }, { unitId: "b", panel: { i: 0, j: 0 } }]`
- F2 @ `restartedClock` : Only one whose Gardens stand has the longer clock.
  - run `[{ zonExempt: true, sustainability: "5◈" }, { sustainability: "5◈" }].map((s) => restartedClock(s, 3))` = `[21, null]`
