# File Clauses: module/engine/combat-process.mjs

- F1 @ `TRANSITIONS` : Every state it leads to exists.
  - run `Object.values(TRANSITIONS).filter((s) => !STATES.includes(s))` = `[]`
- F2 @ `legalEvents` : A Luck Check may always be declined.
  - run `["s21_luckyHit", "s22_duContest", "s24_luckyEvasion", "s25_auContest"].every((s) => legalEvents(s).includes("declined"))` = `true`
- F3 @ `advance` : A step that is not in the table throws.
  - run `advance(begin({ attackerId: "a", defenderId: "b", attack: {} }), "success")` throws `Illegal Combat Process transition`
- F4 @ `damageFactorOf` : Percent add up, and factors multiply.
  - run `damageFactorOf({ damagePercents: [50, 50], damageFactors: [0.5] })` = `1`
- F5 @ `beginFanOut` : One Process a defender, in one group.
  - run `((l) => [l.length, l.every((p) => p.isAoE), new Set(l.map((p) => p.groupId)).size])(beginFanOut({ attackerId: "a", targetIds: ["b", "c"], attack: {} }))` = `[2, true, 1]`
