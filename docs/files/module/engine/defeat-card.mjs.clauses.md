# File Clauses: module/engine/defeat-card.mjs

- F1 @ `countedNames` : Names that repeat are counted.
  - run `countedNames(["Horror", "Elder Horror", "Horror"])` = `"2 × Horror, Elder Horror"`
- F2 @ `postDefeatCard` : Every client can read the flag of a feigned one, though the card does not show it.
  - has `...(feigned ? { feigned: true } : {})`
