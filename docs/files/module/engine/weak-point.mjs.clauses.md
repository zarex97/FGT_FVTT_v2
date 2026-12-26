# File Clauses: module/engine/weak-point.mjs

- F1 @ `exposedWeakPoint` : A Unit with none exposes none.
  - run `exposedWeakPoint({ weakPoints: [] }, {}, {})` = `null`
- F2 @ `offerWeakPoint` : The Heel's window names the defender by its own name, not its public one.
  - has `{ name: defenderDoc.name, chance: plain.chance }`
