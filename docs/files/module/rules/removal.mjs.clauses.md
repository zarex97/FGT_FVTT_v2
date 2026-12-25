# File Clauses: module/rules/removal.mjs

- F1 @ `removalPlan` : The bearer's resistance keeps a buff, never a debuff.
  - run ``removalPlan({ candidates: [{ defId: "a", polarity: "buff" }, { defId: "b", polarity: "debuff" }], bearer: { buffRemovalResist: [{ value: 35 }] }, rolls: { a: 66, b: 100 } })`` = `{ removed: ["b"], resisted: [{ defId: "a", chance: 65, roll: 66 }] }`
- F2 @ `removalTargets` : The Unremovable twin of a removed effect stays.
  - run ``removalTargets([{ defId: "a", documentId: "1" }, { defId: "a", documentId: "2", unremovable: true }], ["a"])`` = `["1"]`
- F3 @ `isUnremovable` : `removableOnlyBy` opens only to that grade.
  - run ``["EX", "A", null].map((rank) => isUnremovable({ removableOnlyBy: { rank: "EX" } }, null, { by: rank && { rank } }))`` = `[false, true, true]`
- F4 @ `removalPlan` : A candidate that got no roll comes off.
  - run `removalPlan({ candidates: [{ defId: "a", polarity: "buff" }], bearer: { buffRemovalResist: [{ value: 35 }] } }).removed` = `["a"]`
