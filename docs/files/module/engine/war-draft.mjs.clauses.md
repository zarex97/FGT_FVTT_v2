# File Clauses: module/engine/war-draft.mjs

- F1 @ `TURNS_BY_WAR` : A Round has three Turns in a Great Holy Grail War, eight in a Holy Grail War.
  - run `TURNS_BY_WAR` = `{ greatHolyGrailWar: 3, holyGrailWar: 8, custom: 3 }`
- F2 @ `buildFromDraft` : Nothing is written before every refusal was asked.
  - before `if (refusals.length > 0) return refuse(` `await commit(draft)`
  - test `test/unit/war-draft.test.mjs` `refuses before it writes: a missing pick, a rule with no such value, a War of one side`
