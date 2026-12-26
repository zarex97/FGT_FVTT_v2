# File Clauses: module/engine/token-footprint.mjs

- F1 @ `footprintSize` : A size below one panel is none.
  - run `[footprintSize({ system: { footprint: { w: 9, h: 9 } } }), footprintSize({ system: { footprint: { w: 0, h: 1 } } })]` = `[{ width: 9, height: 9 }, null]`
- F2 @ `centredOrigin` : With no room at the edge there is no centre.
  - run `[null, { iMin: 5, iMax: 9, jMin: 0, jMax: 9 }].map((b) => centredOrigin({ i: 5, j: 5, h: 1, w: 1 }, { height: 3, width: 3 }, b))` = `[{ i: 4, j: 4 }, null]`
