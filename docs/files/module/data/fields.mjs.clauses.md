# File Clauses: module/data/fields.mjs

- F1 @ `RankField` : Unranked is allowed in three spellings.
  - has `if (value === null || value === "" || value === "-") return true;`
- F2 @ `TickField` : The text is checked by the parser that later reads it.
  - has `parseTick(value);`
- F3 @ `resourceField` : Both halves may be null: a Unit that cannot be damaged has no Health.
  - count 2 `nullable: true`
