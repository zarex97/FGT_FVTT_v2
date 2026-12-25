# File Clauses: module/rules/targeting/shapes.mjs

- F1 @ `expand` : An unknown shape is refused.
  - run `expand({ kind: "star" }, { panel: { i: 0, j: 0 } })` throws `Unknown targeting shape`
- F2 @ `orthogonalAdjacentRect` : The caster is not in the block.
  - run `orthogonalAdjacentRect({ i: 0, j: 0 }, 3, 1, "n").every((p) => p.i === -1)` = `true`
- F3 @ `edgeOffsets` : A 3-wide block has one place on a side of 3, two on a side of 2.
  - run `[edgeOffsets(3, 3), edgeOffsets(2, 3)]` = `[[0], [-1, 0]]`
- F4 @ `expand` : A ring is read from `inner` and `outer`; with the picker's `r` alone it is empty.
  - run ``[{ kind: "ring", inner: 1, outer: 1 }, { kind: "ring", r: 1 }].map((s) => expand(s, { panel: { i: 5, j: 5 } }).panels.length)`` = `[8, 0]`
- F5 @ `expand` : A line `unlessLargeBoard` goes one way on a board over 13, but a wide one goes both.
  - run ``[1, 3].map((width) => expand({ kind: "line", length: 3, width, bidirectional: "unlessLargeBoard" }, { direction: "n", casterPanel: { i: 10, j: 10 } }, { bounds: { iMin: 0, jMin: 0, iMax: 24, jMax: 24 } }).panels.length)`` = `[3, 18]`
