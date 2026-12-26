# File Clauses: module/rules/desync.mjs

- F1 @ `boardChecksum` : The order of Units and effects does not count.
  - run `boardChecksum({ units: [{ id: "a", health: 1, effects: ["x", "y"] }, { id: "b", health: 2 }] }) === boardChecksum({ units: [{ id: "b", health: 2 }, { id: "a", health: 1, effects: ["y", "x"] }] })` = `true`
- F2 @ `boardChecksum` : A Unit that cannot be damaged differs from one at 0.
  - run `boardChecksum({ units: [{ id: "a", health: null }] }) === boardChecksum({ units: [{ id: "a", health: 0 }] })` = `false`
- F3 @ `compareChecksums` : A client that heard nothing does not refresh.
  - run `compareChecksums(null, "x")` = `{ agreed: true, shouldRefresh: false }`
