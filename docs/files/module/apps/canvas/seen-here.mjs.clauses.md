# File Clauses: module/apps/canvas/seen-here.mjs

- F1 @ `optionsShown` : A refused Unit nobody sees is left out; a legal one stays.
  - run `optionsShown([{ legal: true, placement: { unitId: "a" } }, { legal: false, placement: { unitId: "b" } }, { legal: false }], []).length` = `2`
- F2 @ `nearestFirst` : An enemy far off comes before one's own next to one.
  - run ``((c) => nearestFirst([{ placement: { unitId: "own" } }, { placement: { unitId: "foe" } }], c, [{ id: "own", factionId: "f", panel: { i: 0, j: 1 } }, { id: "foe", factionId: "g", panel: { i: 9, j: 9 } }]).map((o) => o.placement.unitId))({ factionId: "f", panel: { i: 0, j: 0 } })`` = `["foe", "own"]`
