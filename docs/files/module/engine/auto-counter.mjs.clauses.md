# File Clauses: module/engine/auto-counter.mjs

- F1 @ `provoke` : Two causes from one Unit make one Counter.
  - run ``((bearer) => { const r = ["attacked", "debuffed"].map((cause) => provoke({ bearer, provokerId: "x", cause })); return [r, takePending().length, pendingCount()]; })({ id: "m", autoCounters: [{ on: ["attacked", "debuffed"], ability: "f" }] })`` = `[[true, false], 1, 0]`
- F2 @ `whileDraining` : Nothing is queued meanwhile.
  - run ``await whileDraining(async () => provoke({ bearer: { id: "m", autoCounters: [{ on: ["attacked"], ability: "f" }] }, provokerId: "x", cause: "attacked" }))`` = `false`
- F3 @ `debuffsIn` : A debuff on oneself provokes nobody.
  - run ``debuffsIn([{ t: "applyEffect", unitId: "a", effect: { polarity: "debuff", sourceUnitId: "a" } }, { t: "applyEffect", unitId: "a", effect: { polarity: "debuff", sourceUnitId: "b" } }])`` = `[{ unitId: "a", sourceId: "b" }]`
