# File Clauses: module/rules/stance.mjs

- F1 @ `mayChangeStance` : Once he acted, or in another's Turn, he may not declare.
  - run `[{}, { acted: true }, { isOwnTurn: false }].map((c) => mayChangeStance({ stanceSpec: { states: ["dismounted", "mounted"] } }, "mounted", c).reason ?? "ok")` = `["ok", "acted", "notYourTurn"]`
- F2 @ `forcedStanceFor` : Nothing is written when he stands so already.
  - run `["mounted", "dismounted"].map((stance) => forcedStanceFor({ stance, stanceSpec: { states: ["dismounted", "mounted"], forcedOutsideOwnTurn: "dismounted" } }, { isOwnTurn: false }))` = `["dismounted", null]`
