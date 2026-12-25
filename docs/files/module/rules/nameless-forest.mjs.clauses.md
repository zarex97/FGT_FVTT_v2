# File Clauses: module/rules/nameless-forest.mjs

- F1 @ `deathRollOutcome` : A roll equal to the Tokens takes the Unit, but not at home.
  - run `[[2, 1, false], [3, 3, false], [3, 4, false], [3, 1, true]].map(([tokens, roll, inHomeBase]) => deathRollOutcome({ tokens, roll, inHomeBase }).deleted)` = `[false, true, false, false]`
- F2 @ `mayAttemptEscape` : Once a Turn, and in the Turn it acts.
  - run `[[{}, "a"], [{}, "b"], [{ namelessForestAttempts: 1 }, "a"]].map(([turnState, actingFactionId]) => mayAttemptEscape({ effects: ["namelessForest"], factionId: "a", turnState }, { actingFactionId }).reason)` = `[null, "notItsTurn", "alreadyTriedThisTurn"]`
