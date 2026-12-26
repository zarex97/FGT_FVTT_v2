# File Clauses: module/rules/roll-log.mjs

- F1 @ `append` : A record already there is not added again.
  - run `append([{ id: "a" }], { id: "a" }).length` = `1`
- F2 @ `chainOf` : A reroll keeps the first roll, and the chain gives both.
  - run ``chainOf(reroll([record({ id: "a", raw: 3, total: 3 })], "a", { id: "b", raw: 9, total: 9 }, "GM"), "b").map((r) => r.raw)`` = `[3, 9]`
- F3 @ `visibleTo` : A visibility it does not know is for the GM alone.
  - run `visibleTo([{ id: "a", visibility: "secret" }, { id: "b", visibility: "public" }], {}).map((r) => r.id)` = `["b"]`
