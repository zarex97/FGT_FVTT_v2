# File Clauses: module/rules/intel.mjs

- F1 @ `payAct` : A second Attack in one Turn pays only what is above the first; a new Turn starts over.
  - run ``(() => { let l = null; return [[1, 2], [1, 4], [1, 4], [2, 2]].map(([tick, value]) => { const r = payAct(l, { tick, unitId: "u", kind: "attack", value }); l = r.ledger; return r.paid; }); })()`` = `[2, 2, 0, 2]`
- F2 @ `SECTIONS` : These are the prices.
  - run `SECTIONS.map((s) => [s.key, s.price])` = `[["spells", 8], ["active", 8], ["passive", 8], ["classSkills", 6], ["nps", 32], ["items", 4]]`
- F3 @ `isSectionComplete` : A new ability opens it again.
  - run ``[["a"], ["a", "b"]].map((pool) => isSectionComplete({ complete: true, known: ["a"] }, pool))`` = `[true, false]`
- F4 @ `entryValue` : A key that is no Entry throws.
  - run `entryValue("trueName", {})` throws `no Dossier Entry`
- F5 @ `witnessesOf` : One who is part of it earns double, wherever it stands, and the actor's own Faction nothing.
  - run ``[...witnessesOf({ actor: { id: "a", kind: "servant", faction: "r", panel: { i: 0, j: 0 } }, kind: "np", involvedIds: ["b", "c"], board: { units: [{ id: "b", kind: "servant", faction: "b", panel: { i: 50, j: 0 } }, { id: "c", kind: "servant", faction: "r", panel: { i: 0, j: 1 } }] } })]`` = `[["b", 16]]`
