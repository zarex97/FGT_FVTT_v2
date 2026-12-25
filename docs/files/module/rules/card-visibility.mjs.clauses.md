# File Clauses: module/rules/card-visibility.mjs

- F1 @ `redactSources` : A row without a side stays.
  - run `redactSources([{ source: "a", side: "defender" }, { source: "facing" }], "defender").map((r) => r.source)` = `["facing"]`
- F2 @ `cardFor` : A bystander reads the header and the count of effects, and no damage.
  - run ``((c) => [c.header, c.damage, c.breakdown, c.effects])(cardFor({ summary: "A hits B", total: 90, effects: ["Burn", "Stun"], breakdown: [] }, { id: "u" }))`` = `["A hits B", null, null, 2]`
- F3 @ `cardFor` : An open table does not show a GM's roll.
  - run `cardFor({ rolls: [{ visibility: "gm" }] }, { id: "u", openTable: true }).rolls.length` = `0`
- F4 @ `effectLine` : `noop` is said in a player's words.
  - run `effectLine({ name: "Burn", outcome: "noop", reason: "immune" })` = `"Burn: not applied, immune"`
