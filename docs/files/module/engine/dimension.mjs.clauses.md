# File Clauses: module/engine/dimension.mjs

- F1 @ `travelDistance` : Two panels, and one more for each third of a Round.
  - run `[0, 1, 6].map((turnsInside) => travelDistance({}, { turnsInside, turnsPerRound: 3 }))` = `[2, 3, 8]`
- F2 @ `orient` : A quarter turn four times is no turn.
  - run `[orient({ i: 1, j: 2 }, "r90"), orient({ i: 1, j: 2 }, "m0")]` = `[{ i: 2, j: -1 }, { i: 1, j: -2 }]`
- F3 @ `onOwnerDefeat` : If his Luck Check fails, all inside go with him.
  - run `onOwnerDefeat({ onOwnerDefeat: {} }, { succeeded: false, occupants: ["a", "b"] }).erased` = `["a", "b"]`
