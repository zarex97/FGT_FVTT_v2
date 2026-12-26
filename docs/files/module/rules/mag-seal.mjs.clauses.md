# File Clauses: module/rules/mag-seal.mjs

- F1 @ `usesMagOnly` : A spec that states nothing is not MAG alone.
  - run `[{ component: "mag" }, { sources: [{ component: "mag" }, { component: "str" }] }, {}].map(usesMagOnly)` = `[true, false, false]`
- F2 @ `strPartUnderSeal` : Without the seal the base is left as it is.
  - run `[[], [{ scope: "magAttack" }]].map((s) => strPartUnderSeal({ sources: [{ component: "mag" }, { component: "str" }] }, { suppressions: s }).sources.length)` = `[2, 1]`
