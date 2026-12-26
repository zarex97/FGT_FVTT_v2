# File Clauses: module/engine/war.mjs

- F1 @ `warRule` : A word that is no War Rule throws.
  - run `warRule("noSuchRule")` throws `is not a War Rule`
- F2 @ `warRule` : A rule stored as nothing stays nothing.
  - run `warRule("region", { system: { region: null } })` = `null`
- F3 @ `isWarGM` : With no GM here nobody runs it.
  - run `isWarGM({ scene: "s" })` = `false`
