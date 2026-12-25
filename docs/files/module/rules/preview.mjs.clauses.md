# File Clauses: module/rules/preview.mjs

- F1 @ `formulaBounds` : Only `NdF+B` is read.
  - run `["2d10+5", "1d4", "@x"].map(formulaBounds)` = `[{ min: 7, max: 25 }, { min: 1, max: 4 }, { min: 0, max: 0 }]`
- F2 @ `rollsFor` : For the least damage the subtracted die is at its most.
  - run `rollsFor("min", { isCrit: false }).attackMinus` = `50`
- F3 @ `formatRange` : The Crit stands beside the plain range, and is left out when it cannot fall.
  - run `[formatRange({ min: 1, max: 2, crit: { min: 5, max: 9 } }), formatRange({ min: 1, max: 2, crit: { min: 5, max: 9 }, critical: "never" })]` = `["1 – 2 (Crit 5 – 9)", "1 – 2"]`
