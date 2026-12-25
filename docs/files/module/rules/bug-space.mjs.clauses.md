# File Clauses: module/rules/bug-space.mjs

- F1 @ `isOffBoard` : A held Unit is back while it is struck.
  - run `[{ heldIn: "a" }, { heldIn: "a", heldStruck: true }, {}].map((system) => isOffBoard({ system }))` = `[true, false, false]`
- F2 @ `bugSpaceCapacity` : A mode that is on raises it.
  - run `[false, true].map((active) => bugSpaceCapacity([{ system: { bugSpace: { capacity: 3, capacityWhile: [{ mode: "m", capacity: 5 }] } } }, { system: { slug: "m", active } }]))` = `[3, 5]`
- F3 @ `forcedLandings` : Two never land on one panel.
  - run `` new Set(Object.values(forcedLandings([{ id: "a" }, { id: "b" }], { i: 5, j: 5 }, { units: [], bounds: { iMin: 0, jMin: 0, iMax: 9, jMax: 9 } }, () => 0)).map((p) => `${p.i},${p.j}`)).size `` = `2`
