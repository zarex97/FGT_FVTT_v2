# File Clauses: module/engine/effect-applier.mjs

- F1 @ `applyEffect` : A chance of 50 lands on 50 and not on 51.
  - run `[50, 51].map((roll) => applyEffect({ def: { id: "x", polarity: "debuff" }, target: { id: "u" }, chance: 50, source: {}, ctx: { roll, turnsPerRound: 3 } }).outcome)` = `["applied", "resisted"]`
- F2 @ `applyEffect` : An immunity that names it blocks it, and says it by its name.
  - run `applyEffect({ def: { id: "burn", name: "Burn", polarity: "debuff" }, target: { id: "u", immunities: ["burn"] }, ctx: { turnsPerRound: 3 } }).reason` = `"Burn Immune"`
- F3 @ `applyEffect` : Under `highestOnly` the stronger one is added and the weaker one is not removed.
  - run `applyEffect({ def: { id: "x", stacking: "highestOnly" }, target: { id: "u", effects: ["x"], effectInstances: [{ id: "i", defId: "x", magnitude: 1 }] }, magnitude: 2, ctx: { turnsPerRound: 3 } }).intents.map((i) => i.t)` = `["applyEffect"]`
