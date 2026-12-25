# File Clauses: module/rules/damage/dice-count.mjs

- F1 @ `damageFromDice` : A die equal to the threshold counts.
  - run `damageFromDice({ perSuccess: { amount: 25 } }, [6, 3, 2, 5, 1, 4], 3)` = `{ successes: 4, total: 100 }`
- F2 @ `thresholdFor` : A modifier that does not apply is still reported.
  - run `(({ threshold, applied }) => [threshold, applied.map((a) => a.met)])(thresholdFor({ threshold: { base: 5, modifiers: [{ delta: -1, predicate: ["a"] }, { delta: -1, predicate: ["b"] }] } }, { options: new Set(["a"]) }))` = `[4, [true, false]]`
