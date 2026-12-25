# File Clauses: module/rules/cover.mjs

- F1 @ `coverFactor` : The increase is divided, not the damage.
  - run `[0, 1, 2, 4].map(coverFactor)` = `[1, 2, 1.5, 1.25]`
- F2 @ `coveringServantsFor` : A Servant outside the area cannot cover.
  - test `test/unit/cover.test.mjs` `refuses one standing OUTSIDE the area, however close`
- F3 @ `shoveDestination` : The nearest free panel outside is chosen, and a taken one is skipped.
  - run `shoveDestination({ id: "m", panel: { i: 0, j: 0 } }, [{ i: 0, j: 0 }], { units: [{ id: "x", panel: { i: -1, j: -1 } }] })` = `{ i: -1, j: 0 }`
