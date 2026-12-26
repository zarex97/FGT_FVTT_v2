# File Clauses: module/engine/token-vision.mjs

- F1 @ `syncVision` : Equal sight is not written again.
  - has `if (sameSight(token.sight, next.sight)) continue`
- F2 @ `sightFor` : A journal's actor, or none, has no sight.
  - run `[sightFor(null), sightFor({ type: "npc" })]` = `[null, null]`
