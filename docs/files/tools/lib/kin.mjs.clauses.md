# File Clauses: tools/lib/kin.mjs

- F1 @ `normalize` : Two bearers' figures read the same.
  - run `normalize("Reduce damage to Karna by 40%", "Karna") === normalize("Reduce damage to Gawain by 20%", "Gawain")` = `true`
- F2 @ `jaccard` : Half the pairs shared is a third of all.
  - run `jaccard(new Set(["a", "b"]), new Set(["b", "c"])).toFixed(2)` = `"0.33"`
