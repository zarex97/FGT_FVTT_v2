# File Clauses: module/rules/history.mjs

- F1 @ `historyWanted` : A defeated Unit's ability still counts.
  - run `historyWanted({ units: [{ defeated: true, abilities: [{ requiresHistory: true }] }] })` = `true`
- F2 @ `snapshotUnit` : A flattened pool keeps its own maximum.
  - run `snapshotUnit({ health: 299, maxHealth: 900 }, 1).stats.health` = `{ value: 299, max: 900 }`
- F3 @ `snapshotUnit` : A Unit's place is not kept.
  - run `Object.keys(snapshotUnit({ panel: { i: 1, j: 1 }, facing: "n" }, 1)).some((k) => ["panel", "facing"].includes(k))` = `false`
- F4 @ `applyPatch` : A difference put back on its base gives the newer one.
  - run `(() => { const a = { x: 1, y: 2 }, b = { x: 1, y: 3 }; return applyPatch(a, diffSnapshots(a, b)); })()` = `{ x: 1, y: 3 }`
