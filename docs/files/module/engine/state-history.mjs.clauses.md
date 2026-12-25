# File Clauses: module/engine/state-history.mjs

- F1 @ `RETENTION_TURNS` : Twenty Turns at three to the Round.
  - run `RETENTION_TURNS(3)` = `20`
- F2 @ `recordTurn` : With nobody who reads history nothing is kept.
  - run `recordTurn({ units: [{ id: "u" }] }, 1)` = `null`
- F3 @ `stateAt` : A Turn before the oldest entry is unknown, not the oldest.
  - run ``[4, 5, 9].map((t) => stateAt({ u: { entries: [{ globalTurn: 5, full: { a: 1 } }] } }, "u", t))`` = `[null, { a: 1 }, { a: 1 }]`
