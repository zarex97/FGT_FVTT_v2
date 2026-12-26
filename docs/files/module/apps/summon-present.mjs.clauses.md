# File Clauses: module/apps/summon-present.mjs

- F1 @ `describe` : The sum is written out.
  - run `describe({ id: "l", label: "L", base: 18, applied: -2, value: 16, roll: { formula: "1d4" } }).workings` = `"18 − 2 (1d4)"`
- F2 @ `filterCatalogue` : A name that begins with it comes first.
  - run `filterCatalogue([{ name: "Remy" }, { name: "EMIYA" }, { name: "Zed" }], "em").map((e) => e.name)` = `["EMIYA", "Remy"]`
