# File Clauses: module/rules/auras.mjs

- F1 @ `collectAuras` : Without a list of relations it reaches allies and its bearer, within its radius.
  - run ``((s, ...o) => [s, ...o].map((u) => collectAuras(u, { units: [s, ...o] }).length))({ id: "s", faction: "r", panel: { i: 0, j: 0 }, auras: [{ key: "atkUp", value: 10, radius: 2 }] }, { id: "a", faction: "r", panel: { i: 0, j: 2 } }, { id: "far", faction: "r", panel: { i: 0, j: 3 } }, { id: "e", faction: "b", panel: { i: 0, j: 1 } })`` = `[1, 1, 0, 0]`
- F2 @ `resolveStacking` : Of two of one kind, the higher counts.
  - run ``((u) => collectAuras(u, { units: [u, { id: "a", faction: "r", panel: { i: 0, j: 1 }, auras: [{ key: "atkUp", value: 10, radius: 2 }] }, { id: "b", faction: "r", panel: { i: 0, j: 1 }, auras: [{ key: "atkUp", value: 30, radius: 2 }] }] }).map((m) => m.value))({ id: "u", faction: "r", panel: { i: 0, j: 0 } })`` = `[30]`
- F3 @ `auraMov` : The floor does not raise a MOV that is under it.
  - run `[auraMov(6, { value: -9, floor: 1 }), auraMov(0, { value: -2, floor: 1 })]` = `[1, 0]`
- F4 @ `ROUTES` : These kinds go elsewhere than `modifiers`.
  - run `Object.keys(ROUTES)` = `["ApplicationChance", "DamageNegation", "Compulsion", "untargetable", "checkModifier", "autoSucceed"]`
