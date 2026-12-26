# File Clauses: module/rules/use-record.mjs

- F1 @ `noteFact` : An unknown fact is an error.
  - run `noteFact(emptyUseRecord(), "odd", 1)` throws `holds no fact "odd"`
- F2 @ `useFacts` : Only what landed counts, by the polarity it landed with.
  - run `(({ effectsApplied, debuffsInflicted }) => [effectsApplied, debuffsInflicted])(useFacts({ landings: [{ defId: "a", polarity: "debuff", outcome: "applied" }, { defId: "b", polarity: "buff", outcome: "applied" }, { defId: "c", polarity: "debuff", outcome: "resisted" }] }))` = `[2, 1]`
- F3 @ `declarationRecord` : A Counter's hit is not the declaration's.
  - run `declarationRecord([{ state: { defenderId: "a" }, result: {} }, { state: { defenderId: "b", isCounter: true }, result: {} }]).facts.unitsHit` = `1`
