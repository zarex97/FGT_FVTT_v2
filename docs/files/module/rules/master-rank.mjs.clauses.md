# File Clauses: module/rules/master-rank.mjs

- F1 @ `tierOf` : A text that is no Rank is Rankless and throws nothing.
  - run `["A", "B", "C", "", "Rank A"].map((rank) => tierOf({ rank }))` = `["high", "high", "low", "rankless", "rankless"]`
- F2 @ `paysHighColumn` : A Rankless Master pays the cheaper price but has no High Rank.
  - run `[paysHighColumn({ rank: "" }), isHighRank({ rank: "" }), grantBudget({ rank: "A" })]` = `[true, false, 1]`
