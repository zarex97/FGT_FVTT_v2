# File Clauses: module/apps/canvas/target-review.mjs

- F1 @ `choicePreselection` : No tick is made for the player where there is a choice.
  - run `[1, 2].map((max) => choicePreselection([{ unitId: "a" }, { unitId: "b" }], max))` = `[[], ["a", "b"]]`
- F2 @ `choiceIsComplete` : At least one, and not more than it takes.
  - run `[0, 1, 2].map((n) => choiceIsComplete(n, 1))` = `[false, true, false]`
