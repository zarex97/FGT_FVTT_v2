# File Clauses: module/rules/movement.mjs

- F1 @ `canStopOn` : An ally's panel may be crossed and not stopped on; an enemy's neither.
  - run ``["r", "b"].map((faction) => { const u = { id: "u", faction: "r", panel: { i: 0, j: 0 } }; const b = { units: [u, { id: "o", faction, kind: "servant", panel: { i: 0, j: 1 } }] }; return [canPassThrough({ i: 0, j: 1 }, u, b), canStopOn({ i: 0, j: 1 }, u, b)]; })`` = `[[true, false], [false, false]]`
- F2 @ `inEnemyMasterProtection` : A Master alone closes nothing; with its Servant within 2 it does.
  - run ``[2, 3].map((j) => inEnemyMasterProtection({ i: 1, j: 0 }, { id: "u", faction: "r" }, { units: [{ id: "m", kind: "master", faction: "b", panel: { i: 0, j: 0 } }, { id: "s", kind: "servant", faction: "b", masterId: "m", panel: { i: 0, j } }] }))`` = `[true, false]`
- F3 @ `effectiveMov` : Slow halves first, then terrain takes its panel.
  - run `effectiveMov({ mov: 7, effects: ["slow"], terrainEffects: { movDelta: -1 } })` = `2`
- F4 @ `validatePath` : A diagonal step and too long a path are both said.
  - run `validatePath([{ i: 1, j: 1 }, { i: 1, j: 2 }], { id: "u", mov: 1, panel: { i: 0, j: 0 } }, { units: [] }).reasons.length` = `2`
- F5 @ `ridingDestinations` : A table may hold a ride to rows and columns.
  - run ``["", "orthogonal"].map((ridingAttackLines) => ridingDestinations({ id: "u", mov: 1, panel: { i: 5, j: 5 } }, { units: [], rules: { ridingAttackLines } }).length)`` = `[8, 4]`
