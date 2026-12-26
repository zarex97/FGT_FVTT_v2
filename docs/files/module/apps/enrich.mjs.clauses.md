# File Clauses: module/apps/enrich.mjs

- F1 @ `enrichText` : No die may be rolled from a description.
  - has `rolls: false`
- F2 @ `effectFacts` : A chance of 100 is not said.
  - run `[100, 50].map((baseChance) => effectFacts({ polarity: "buff", baseChance }).rows.filter((r) => r.label === "FGT.Sheet.BaseChance").map((r) => r.value))` = `[[], ["50%"]]`
