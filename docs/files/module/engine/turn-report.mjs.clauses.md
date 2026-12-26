# File Clauses: module/engine/turn-report.mjs

- F1 @ `turnEndCard` : Nothing changed, no card.
  - run `turnEndCard([], String, String)` = `null`
- F2 @ `turnEndCard` : A clock cut by more than was left says what was left.
  - run ``turnEndCard([{ t: "cooldown", unitId: "u", abilityId: "a", mode: "reduce", ticks: 5, source: "s" }], String, (k, d) => d ? String(d.ticks) : k, undefined, new Map([["u:a", 2]])).includes("<li>2</li>")`` = `true`
- F3 @ `endingLines` : Its Health figures do not go through the cloak.
  - lacks `cloakMark(`
