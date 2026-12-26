# File Clauses: module/engine/concealment.mjs

- F1 @ `runDiscoverChecks` : A look is charged before its die is thrown.
  - before `await saveBudget(actor, { tick, spent, acquiredAt })` `new Roll("1d100")`
- F2 @ `discloseSecretPoison` : Each card comes before its hit.
  - before `await announce(` `I.damage(`
