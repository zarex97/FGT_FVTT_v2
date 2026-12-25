# File Clauses: module/rules/compulsion.mjs

- F1 @ `annotateCompulsions` : A Decoy reaches an enemy by its radius, or by the enemy's Range when that is more.
  - run ``[[3, 1], [4, 1], [4, 4]].map(([j, range]) => { const e = { id: "e", factionId: "b", faction: "b", panel: { i: 0, j }, range }; const d = { id: "d", factionId: "r", faction: "r", panel: { i: 0, j: 0 }, suppressions: [{ scope: "targeting", decoy: true }] }; annotateCompulsions([e, d], { units: [e, d] }); return e.decoy?.sourceUnitId ?? null; })`` = `["d", null, "d"]`
- F2 @ `nearestUnits` : Platforms and the defeated are not counted.
  - run ``nearestUnits({ id: "a", panel: { i: 0, j: 0 } }, [{ id: "p", kind: "platform", panel: { i: 0, j: 1 } }, { id: "x", defeated: true, panel: { i: 0, j: 1 } }, { id: "b", panel: { i: 0, j: 5 } }])`` = `["b"]`
- F3 @ `compulsionNarrowing` : One that binds Attacks only lets a Skill through.
  - run ``[true, false].map((isAttack) => compulsionNarrowing({ compulsions: [{ forcesTarget: true, attacksOnly: true, targetIds: ["t"] }] }, { isAttack, area: false }).narrow)`` = `[["t"], []]`
