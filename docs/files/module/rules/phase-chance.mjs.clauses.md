# File Clauses: module/rules/phase-chance.mjs

- F1 @ `phaseChance` : Prelati's Encouragement grows by 15 a use up to 90.
  - run `[0, 1, 9].map((n) => phaseChance({ value: 15, perPriorUse: 15, max: 90 }, n))` = `[15, 30, 90]`
- F2 @ `phaseChance` : A modifier counts only while its predicate holds.
  - run `[new Set(), new Set(["a"])].map((o) => phaseChance({ value: 100, modifiers: [{ add: -20, predicate: ["a"] }] }, 0, o))` = `[100, 80]`
