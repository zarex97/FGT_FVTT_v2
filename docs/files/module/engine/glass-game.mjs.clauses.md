# File Clauses: module/engine/glass-game.mjs

- F1 @ `rewindScript` : With nobody to turn back nothing is written.
  - run `rewindScript({ self: { id: "n" }, board: { units: [] }, tick: 9, rewindTurns: 3 })` = `[]`
- F2 @ `glassGameLine` : A rewind that reached nobody has no card.
  - run `glassGameLine({ unitId: "n", rewound: [] }, String, String)` = `null`
