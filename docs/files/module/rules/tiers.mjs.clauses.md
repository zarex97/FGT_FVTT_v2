# File Clauses: module/rules/tiers.mjs

- F1 @ `resolveTierRefs` : A name that no tier gives is refused.
  - run `resolveTierRefs({ a: "@tier.x" }, {})` throws `No tier gives "x"`
- F2 @ `tierSpend` : No more than `max` are spent, and the nearest to its end goes first.
  - run ``tierSpend({ ability: { system: { kind: "skill" } }, instances: [{ id: "a", defId: "t" }, { id: "b", defId: "t", expiry: 3 }], defOf: () => ({ spentForTier: { max: 1 } }) })`` = `{ defId: "t", spentIds: ["b"], tier: 1 }`
- F3 @ `chosenTierView` : A choice outside the tiers gives null.
  - run `chosenTierView({ system: { tierChoice: true, tiers: [{}] } }, 1)` = `null`
- F4 @ `tierView` : A tier sets the rank, and keeps the rest.
  - run ``((v) => [v.system.rank, v.system.kind, v.system.phases])(tierView({ system: { rank: "B", kind: "skill", phases: ["@tier.n"], tiers: [{ refs: { n: 1 } }, { rank: "A", refs: { n: 2 } }] } }, 1))`` = `["A", "skill", [2]]`
