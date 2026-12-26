# File Clauses: module/rules/explain.mjs

- F1 @ `explainDamage` : A stage that did nothing is kept.
  - run ``explainDamage({ total: 5, breakdown: [{ index: 9, before: { phys: 5 }, after: { phys: 5 } }] }).rows.map((r) => [r.label, r.delta, r.inert])`` = `[["ZON penalty", "—", true]]`
- F2 @ `explainDamage` : A later adjustment has its label and no index.
  - run ``explainDamage({ breakdown: [{ stage: "x", label: "God Hand", from: 10, to: 4 }] }).rows.map((r) => [r.index, r.label, r.delta])`` = `[[null, "God Hand", "−6"]]`
- F3 @ `STAGE_LABELS` : There is one for each stage, 0 to 16.
  - run `STAGE_LABELS.length` = `17`
- F4 @ `summarize` : A hit that dealt nothing asks for no Injury Roll.
  - run `summarize({ total: 0, flags: { exceededInjuryThreshold: true } }).injury` = `null`
