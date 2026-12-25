# File Clauses: module/engine/nameless-forest.mjs

- F1 @ `attemptForestEscape` : A success gives back no Health and no Luck.
  - has `I.setResource(unitId, "resources.namelessForestTokens.value", 0)` `I.removeEffect(unitId, "namelessForest", "escaped")`
  - lacks `I.heal(` `I.statDelta(`
- F2 @ `deathRollLine` : The roll is said whether or not it kills.
  - run ``[{ deleted: true }, { deleted: false }].map((e) => /DeathRoll\.\w+/.exec(deathRollLine({ unitId: "u", ...e }, String, (k) => k))[0])`` = `["DeathRoll.deleted", "DeathRoll.survived"]`
