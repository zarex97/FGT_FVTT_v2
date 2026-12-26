# File Clauses: module/rules/setup-rolls-normal.mjs

- F1 @ `normalServantSetupPlan` : A Lancer's Luck is floored at 0.
  - run `(({ base, min }) => [base, min])(normalServantSetupPlan({ classContainer: "lancer" }).lines.find((l) => l.id === "maxLuck"))` = `[-2, 0]`
- F2 @ `normalMasterSetupPlan` : The Rank is rolled before what derives from it, and only by the coin mode.
  - run `[normalMasterSetupPlan({}, { mode: "coinFlip" }), normalMasterSetupPlan({})].map((p) => p.lines.map((l) => l.id).filter((id) => /rank|base/.test(id)))` = `[["rank", "baseAttackMag"], ["baseAttackMag"]]`
