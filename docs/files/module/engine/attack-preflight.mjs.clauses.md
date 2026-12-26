# File Clauses: module/engine/attack-preflight.mjs

- F1 @ `usageRefusal` : A Round that is too early is said with both numbers.
  - run `usageRefusal({ reason: "round", detail: { requiresRound: 3, round: 1 } })` = `"it cannot be used before Round 3 (this is Round 1)."`
- F2 @ `attackPreflight` : It writes nothing.
  - lacks `await ` `.update(` `spend(`
