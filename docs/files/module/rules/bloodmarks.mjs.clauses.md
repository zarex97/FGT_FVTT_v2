# File Clauses: module/rules/bloodmarks.mjs

- F1 @ `squareFrom` : Only the three sizes make one, and a rectangle does not.
  - run `[4, 5, 6].map((n) => squareFrom([{ i: 0, j: 0 }, { i: 0, j: n }, { i: n, j: 0 }, { i: n, j: n }])?.size ?? null)` = `[5, null, 7]`
- F2 @ `completedSquare` : A stray mark does no harm.
  - run `completedSquare([{ i: 9, j: 9 }, { i: 0, j: 0 }, { i: 0, j: 4 }, { i: 4, j: 0 }, { i: 4, j: 4 }]).panels.length` = `25`
- F3 @ `markSeenBy` : A player of no Faction sees none, and a GM all.
  - run `[markSeenBy({ visibleWithin: 3 }, { userId: "u" }, [], []), markSeenBy({ visibleWithin: 3 }, { isGM: true }, [], [])]` = `[false, true]`
