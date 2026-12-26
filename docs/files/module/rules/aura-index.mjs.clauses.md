# File Clauses: module/rules/aura-index.mjs

- F1 @ `candidatesAt` : An aura of radius 5 is found five panels away and not six, across the squares.
  - run `(() => { const x = buildAuraIndex({ units: [{ id: "a", panel: { i: 0, j: 0 }, auras: [{ radius: 5 }] }] }); return [5, 6].map((j) => candidatesAt(x, { i: 0, j }).length); })()` = `[1, 0]`
- F2 @ `candidatesAt` : One of the whole field is found anywhere.
  - run `candidatesAt(buildAuraIndex({ units: [{ panel: { i: 0, j: 0 }, auras: [{ scope: "field", radius: 2 }] }] }), { i: 20, j: 20 }).length` = `1`
- F3 @ `buildAuraIndex` : A Unit with no panel projects nothing.
  - run `buildAuraIndex({ units: [{ auras: [{ radius: 2 }] }] }).count` = `0`
