# File Clauses: module/rules/targeting/resolve.mjs

- F1 @ `resolveTargets` : An ally in the area is left out, with the reason kept.
  - run ``((r) => [r.units.map((u) => u.unitId), r.excluded.map((e) => e.unitId)])(resolveTargets({ anchor: { kind: "self" }, shape: { kind: "chebyshevRadius", r: 1 }, selection: { relations: ["enemy"] } }, { id: "a", faction: "r", panel: { i: 1, j: 1 } }, { units: [{ id: "a", faction: "r", panel: { i: 1, j: 1 } }, { id: "b", faction: "r", kind: "servant", panel: { i: 1, j: 2 } }, { id: "c", faction: "b", kind: "servant", panel: { i: 0, j: 1 } }] }))`` = `[["c"], ["a", "b"]]`
- F2 @ `resolveTargets` : A user who is not on the board reaches nobody.
  - run `resolveTargets({}, { name: "A" }, { units: [] }).errors` = `["A is not placed on the board."]`
- F3 @ `resolveTargets` : An unknown chooser throws.
  - run `resolveTargets({ anchor: { kind: "self" }, selection: { chooser: "caster" } }, { id: "a", panel: { i: 0, j: 0 } }, { units: [] })` throws `Unknown chooser`
- F4 @ `resolveTargets` : A Counter that misses its target names it by its board name, hidden or not.
  - run ``resolveTargets({ anchor: { kind: "self" }, limits: { requireUnitId: "k" } }, { id: "a", panel: { i: 0, j: 0 } }, { units: [{ id: "k", kind: "servant", name: "Karna", classContainer: "lancer", panel: { i: 9, j: 9 } }] }).errors`` = `["This Counter must include Karna."]`
- F5 @ `unitsShown` : One that cannot be seen is not shown.
  - run `unitsShown({ units: [{ unitId: "a" }, { unitId: "b", unseen: true }] }).length` = `1`
