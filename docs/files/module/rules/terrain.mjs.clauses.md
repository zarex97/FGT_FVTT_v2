# File Clauses: module/rules/terrain.mjs

- F1 @ `terrainEffects` : Two areas of one kind count once; two kinds add.
  - run ``[["forest", "forest"], ["forest", "lava"]].map((types) => terrainEffects({ panel: { i: 0, j: 0 } }, { terrain: { areas: types.map((type) => ({ type, panels: [{ i: 0, j: 0 }] })) } }).movDelta)`` = `[-1, -2]`
- F2 @ `isPenalty` : A higher roll to Evade is the worse one.
  - run `[{ kind: "evade", value: 1 }, { kind: "evade", value: -2 }, { kind: "mov", value: -1 }, { kind: "elementDefDwn", value: 50 }].map(isPenalty)` = `[true, false, true, true]`
- F3 @ `terrainPeriodics` : A `labelOnly` Burning area burns nobody.
  - run ``[false, true].map((labelOnly) => terrainPeriodics([{ id: "u", panel: { i: 0, j: 0 } }], { terrain: { areas: [{ type: "burning", labelOnly, panels: [{ i: 0, j: 0 }] }] } }, "turnEnd").length)`` = `[2, 0]`
- F4 @ `leftTerrainEffects` : An effect tied to a terrain the Unit left is given back to drop.
  - run `leftTerrainEffects([{ defId: "burn", sourceTerrain: "burning" }, { defId: "stun" }], { i: 0, j: 0 }, {}).map((e) => e.defId)` = `["burn"]`
