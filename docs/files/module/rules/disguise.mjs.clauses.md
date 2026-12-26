# File Clauses: module/rules/disguise.mjs

- F1 @ `disguiseOf` : A disguise as nobody is none.
  - run `[disguiseOf({ effectInstances: [{ defId: "disguise", params: { as: "x", name: "N" } }] }).name, disguiseOf({ effectInstances: [{ defId: "disguise" }] })]` = `["N", null]`
- F2 @ `seesTruth` : Only the owner and the GM see through it.
  - run `[seesTruth({}), seesTruth({ isGM: true }), seesTruth({ isTrueOwner: true })]` = `[false, true, true]`
