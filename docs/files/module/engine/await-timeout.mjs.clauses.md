# File Clauses: module/engine/await-timeout.mjs

- F1 @ `promptKey` : Two prompts on one card have two keys.
  - run `promptKey({ state: "a", history: [1, 2] }, { kind: "reaction", unitId: "u" })` = `"reaction:a:2:u"`
- F2 @ `armTimeout` : Only a GM's client runs a clock.
  - before `if (!game.user.isGM) return` `setTimeout(`
