# File Clauses: module/rules/master-guard.mjs

- F1 @ `guardCase` : A guard beside the Master takes the attack; one two panels off must check.
  - run `[1, 2, 3].map((j) => guardCase({ id: "m", kind: "master", faction: "a", panel: { i: 5, j: 0 } }, { panel: { i: 5, j: 9 } }, { units: [{ id: "s", kind: "servant", faction: "a", masterId: "m", panel: { i: 5, j } }] }).kind)` = `["redirect", "check", "none"]`
- F2 @ `guardCase` : A guard that cannot Move does not check.
  - has `!preventedBy(g, "move").prevented`
- F3 @ `guardsNear` : Only a Master is guarded.
  - run `guardsNear({ id: "m", kind: "servant", panel: { i: 0, j: 0 } }, { units: [] })` = `[]`
