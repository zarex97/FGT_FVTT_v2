# File Clauses: module/engine/applier.mjs

- F1 @ `planApplication` : What this client may not write is sent on, except on the GM's.
  - run `[true, false].map((isGM) => planApplication([{ t: "heal", unitId: "u", amount: 1 }], { canWrite: () => false, isGM }).remote.length)` = `[0, 1]`
- F2 @ `applyIntents` : A bad batch throws before the first write.
  - before `if (plan.problems.length > 0)` `await writeGroup(`
- F3 @ `mergeStages` : The same staged effect twice in one batch is one with both stages.
  - run `mergeStages([1, 2].map((stages) => ({ t: "applyEffect", unitId: "u", effect: { defId: "curse", stages } }))).map((i) => i.effect.stages)` = `[3]`
- F4 @ `healingPercent` : It never goes under nothing.
  - run `healingPercent({ healingReceived: [{ value: -80 }, { value: -50 }] }, "x")` = `-100`
- F5 @ `cooldownLine` : A clock that did not move has no line.
  - run `[cooldownLine("A", 18, 15), cooldownLine("A", 3, 3)]` = `["A: Cooldown 18 → 15", null]`
