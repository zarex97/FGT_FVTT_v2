# File Clauses: module/rules/ordering.mjs

- F1 @ `orderElements` : The band comes first and then the source, whatever the order they came in.
  - run `orderElements([{ key: "Suppress", sourceId: "a" }, { key: "StatDelta", sourceId: "b" }, { key: "StatDelta", sourceId: "a" }, { key: "RankShift", sourceId: "z" }]).map((e) => e.key + e.sourceId)` = `["RankShiftz", "StatDeltaa", "StatDeltab", "Suppressa"]`
- F2 @ `bandOf` : What reads auras comes after they are collected.
  - run `[bandOf({ key: "Aura" }), bandOf({ key: "StatDelta", consumesAuras: true }), bandOf({ key: "Odd" })]` = `[30, 35, 20]`
