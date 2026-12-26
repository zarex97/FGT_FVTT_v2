# File Clauses: module/rules/cs-namespacing.mjs

- F1 @ `spendPlan` : The granted ones go first.
  - run `spendPlan({ commandSpells: 3, commandSpellsPerServant: { a: 1 } }, "a", 2)` = `{ ok: true, fromPerServant: 1, fromOwn: 1, pools: ["perServant", "own"] }`
- F2 @ `isUnbound` : A grant for one Servant leaves another Unbound.
  - run `["a", "b"].map((s) => isUnbound({ commandSpells: 0, commandSpellsPerServant: { b: 3 } }, s))` = `[true, false]`
