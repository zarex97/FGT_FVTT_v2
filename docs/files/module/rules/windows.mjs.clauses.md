# File Clauses: module/rules/windows.mjs

- F1 @ `ABILITY_WINDOW_IDS` : These are the windows.
  - run `[...ABILITY_WINDOW_IDS].sort()` = `["allyDamageStep", "automatic", "combatPhaseStart", "damageStep", "defendingPhaseStart", "ownTurn", "processEnd", "ridesAttack", "whenAllyAttacked", "whenAttacked", "whenFatallyHit", "whenTargetedByNP"]`
- F2 @ `ABILITY_WINDOWS` : Only `ownTurn` is never offered.
  - run `Object.values(ABILITY_WINDOWS).filter((w) => !w.dispatched).map((w) => w.id)` = `["ownTurn"]`
- F3 @ `usedOnlyDuringOwnTurn` : A second window lifts the refusal, and no window at all is no limit.
  - run ``[["ownTurn"], ["ownTurn", "whenAttacked"], []].map((window) => usedOnlyDuringOwnTurn({ timing: { window } }))`` = `[true, false, false]`
- F4 @ `usedOnlyAtWindows` : `automatic` is not such a moment.
  - run ``["whenAttacked", "automatic", "ownTurn"].map((window) => usedOnlyAtWindows({ timing: { window } }))`` = `[true, false, false]`
