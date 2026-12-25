# File Clauses: module/rules/injury.mjs

- F1 @ `injuryCheck` : A Unit that fell does not roll.
  - run `[injuryCheck({ exceededThreshold: true, damage: 200, healthAfter: 0 }), injuryCheck({ exceededThreshold: true, damage: 200, healthAfter: 5 }), injuryCheck({ exceededThreshold: false, damage: 200, healthAfter: 5 })].map((r) => r.reason)` = `["defeated", "ok", "belowThreshold"]`
- F2 @ `injuryTotalsOf` : An evaded hit is not waited for.
  - run `injuryTotalsOf([{ state: { state: "noDamage" } }, { state: { state: "react" } }, { result: { total: 60, flags: { fixedExtra: 10 } } }])` = `{ total: 60, counted: 50, pending: 1 }`
