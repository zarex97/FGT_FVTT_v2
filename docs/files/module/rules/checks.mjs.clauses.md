# File Clauses: module/rules/checks.mjs

- F1 @ `resolveCheck` : Equal is a success, and the unfavourable table adds 4.
  - run ``["favourable", "unfavourable"].map((table) => resolveCheck({ roll: 10, target: 10, table }).success)`` = `[true, false]`
- F2 @ `evade` : Aim beats Dodge.
  - run `[evade({ roll: 20, agility: 5, hasDodge: true }).success, evade({ roll: 1, agility: 20, hasDodge: true, attackHasAim: true }).success]` = `[true, false]`
- F3 @ `evade` : An empty permit list lets nobody Evade.
  - run `evade({ roll: 1, agility: 20, evadableOnlyBy: [] }).success` = `false`
- F4 @ `chance` : 0 never, 100 always, and a roll equal to the percent succeeds.
  - run `[chance(1, 0), chance(100, 100), chance(40, 40), chance(41, 40)]` = `[false, true, true, false]`
- F5 @ `critChance` : Crit Up does nothing for a Noble Phantasm unless it says so.
  - run ``[[25], [25, 20]].map(([value, npValue]) => critChance({ checkModifiers: [{ check: "crit", value, npValue }] }, null, { isNP: true }).percent)`` = `[50, 70]`
- F6 @ `checkPlan` : A condition with no options to test it on is not met.
  - run `checkPlan({ checkModifiers: [{ check: "evade", value: 3, source: "a", predicate: ["x"] }, { check: "any", value: 1, source: "b" }] }, "evade").modifiers` = `[{ source: "b", value: 1 }]`
