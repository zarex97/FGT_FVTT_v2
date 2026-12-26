# File Clauses: module/engine/ask.mjs

- F1 @ `askUser` : An error in the asking is a decline too.
  - has `was not answered:` `return null`
- F2 @ `askByClock` : An absent player's question is declined after the cap, and that is said.
  - test `test/unit/player-wait.test.mjs` `declines for them after the cap, on a line`
