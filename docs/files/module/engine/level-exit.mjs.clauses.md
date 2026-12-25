# File Clauses: module/engine/level-exit.mjs

- F1 @ `exitLevelFor` : The token's Level first, then the ground, and nothing for one who looks elsewhere.
  - run ``[["d", "b"], ["d", "d"], ["a", null]].map(([viewedId, tokenLevelId]) => exitLevelFor({ deletedIds: new Set(["d"]), viewedId, tokenLevelId, levelIds: ["g", "b"], groundId: "g" }))`` = `["b", "g", null]`
