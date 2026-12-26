# File Clauses: module/engine/command-spells.mjs

- F1 @ `spendCommandSpell` : It is checked, then paid, then its card's Process is changed.
  - before `const verdict = canSpend(command, ctx)` `I.spendCS(`
  - before `await applyWorldIntents(intents` `await interruptProcess(`
- F2 @ `liveServantsOf` : Only one's own Servants that still stand.
  - run `liveServantsOf("m", { units: [{ id: "a", kind: "servant", masterId: "m" }, { id: "b", kind: "servant", masterId: "m", defeated: true }, { id: "c", kind: "servant", masterId: "n" }] }).map((u) => u.id)` = `["a"]`
