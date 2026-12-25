# File Clauses: module/engine/game-log.mjs

- F1 @ `store` : The journal comes first.
  - before `await flushToJournal(combat, flush)` `await combat.update({ "system.log": keep })`
- F2 @ `record` : An entry may be filed under the Round it is about.
  - has `round: at?.round ?? combat.round ?? 0`
