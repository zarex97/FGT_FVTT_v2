# File Clauses: module/engine/schedule.mjs

- F1 @ `runScheduledStrikes` : The record goes first.
  - before `await combat.setFlag("fgt", FLAG, keep)` `await fireStrike(s)`
- F2 @ `fireStrike` : An error is written to the console, and no card says it.
  - has `console.error(` `could not land:`
