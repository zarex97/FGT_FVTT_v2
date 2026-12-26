# File Clauses: tools/sheet-kin.mjs

- F1 @ `verdictOf` : One member with a verdict speaks for its group.
  - has `g.members.map((m) => ledger[m.norm]).find(Boolean)`
