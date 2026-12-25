# File Clauses: module/rules/counter.mjs

- F1 @ `mayCounterAgain` : Any mode but `collateral` closes the chain, and the one aimed at never answers.
  - run ``[["b", "strict"], ["b", "collateral"], ["a", "collateral"], ["b", undefined]].map(([d, m]) => mayCounterAgain({ isCounter: true, requiredTargetId: "a" }, d, m))`` = `[false, true, false, false]`
- F2 @ `answersACounter` : An ability's own `cannotCounter` wins.
  - run ``[false, true].map((cannotCounter) => answersACounter({ type: "noblePhantasm", system: { cannotCounter } }))`` = `[true, false]`
- F3 @ `counterRefusal` : What is no Counter is said first, before a cooldown.
  - run ``counterRefusal({ type: "skill", system: { cannotCounter: true } }, { ok: false, reason: "cooldown" })`` = `"notACounter"`
- F4 @ `counterMustCatchAttacker` : A Noble Phantasm for its own user need not catch the attacker.
  - run ``counterMustCatchAttacker({ type: "noblePhantasm", system: { targeting: { selection: { relations: ["self"] } } } })`` = `false`
