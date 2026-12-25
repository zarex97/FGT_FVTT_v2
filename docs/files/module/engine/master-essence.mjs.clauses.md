# File Clauses: module/engine/master-essence.mjs

- F1 @ `ownEssences` : A copy is not one's own.
  - run `ownEssences({ items: [{ id: "a", type: "masterEssence", system: {} }, { id: "b", type: "masterEssence", system: { grantedBy: "m" } }] }).map((i) => i.id)` = `["a"]`
- F2 @ `draftsEssences` : Only Advanced drafts them, in the mode `essences`.
  - run `[{ masterMode: "essences" }, { masterMode: "essences", ruleset: "normal" }, { masterMode: "rankless" }].map(draftsEssences)` = `[true, false, false]`
