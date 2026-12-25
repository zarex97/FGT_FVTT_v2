# File Clauses: module/rules/targeting/orthogonal.mjs

- F1 @ `orthogonalPanels` : They follow the facing, in the sheet's order.
  - run `` orthogonalPanels({ i: 5, j: 5 }, "e").map((p) => `${p.i},${p.j}`) `` = `["5,6", "5,4", "4,5", "6,5"]`
- F2 @ `orthogonalPanels` : A taken panel is passed on the same line, and the board's edge ends the search.
  - run `orthogonalPanels({ i: 0, j: 0 }, "n", ["front", "back"], { bounds: { iMin: 0, jMin: 0, iMax: 9, jMax: 9 }, occupied: new Set(["1,0"]) })` = `[null, { i: 2, j: 0 }]`
