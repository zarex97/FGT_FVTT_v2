# File Clauses: module/engine/attack-riders.mjs

- F1 @ `landedFace` : A spent face reads as blank.
  - run `landedFace({ abilityKey: "x", oncePerTurnFaces: [2] }, 2, ["x:face:2"])` = `{ face: 1, spent: true }`
- F2 @ `choosableFaces` : Neither the choosing face nor a spent one is offered.
  - run `choosableFaces({ abilityKey: "x", chooseOn: [6], oncePerTurnFaces: [2], faces: { 1: {}, 2: {}, 3: {}, 6: {} } }, ["x:face:2"])` = `[1, 3]`
- F3 @ `riderLockedReactions` : After a failed Evade there is no reaction at all.
  - run `riderLockedReactions({ reaction: "evade", evaded: false })` = `["evade", "block", "counter", "abilities"]`
