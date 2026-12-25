# File Clauses: module/rules/targeting/facing.mjs

- F1 @ `pathClear` : The nearer of two in a line can be targeted and the one behind it cannot.
  - run `["servant", "civilian"].map((kind) => pathClear({ panel: { i: 0, j: 0 } }, { panel: { i: 0, j: 2 } }, { units: [{ kind, panel: { i: 0, j: 1 } }] }))` = `[false, true]`
- F2 @ `directionalEvade` : An area attack comes from no side.
  - run `[directionalEvade("back", false).value, directionalEvade("left", false).value, directionalEvade("back", true), directionalEvade("front", false)]` = `[2, 1, null, null]`
- F3 @ `attackCone` : With no direction it is the front.
  - run `attackCone({ panel: { i: 1, j: 1 } }, null)` = `"front"`
