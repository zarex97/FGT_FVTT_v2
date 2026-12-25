# File Clauses: module/rules/schedule-claim.mjs

- F1 @ `boundaryKey` : A Turn is named with its Round.
  - run `[boundaryKey("turn", { round: 3, turn: 1 }), boundaryKey("round", { round: 3, turn: 1 })]` = `["r3t1", "r3"]`
- F2 @ `alreadyClaimed` : A claim with no token is none, and one of the other kind does not count.
  - run `[alreadyClaimed({ turn: "r1t0" }, "turn", "r1t0"), alreadyClaimed({ turn: "r1t0", turnToken: "x" }, "turn", "r1t0"), alreadyClaimed({ round: "r1", turnToken: "x" }, "round", "r1")]` = `[false, true, false]`
