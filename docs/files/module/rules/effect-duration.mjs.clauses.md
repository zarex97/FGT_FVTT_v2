# File Clauses: module/rules/effect-duration.mjs

- F1 @ `durationChanges` : `set` counts from now and `extend` from the end.
  - run `[{ set: "1◈" }, { extend: "1◈" }].map((p) => durationChanges({ ...p, effects: ["x"] }, [{ id: "i", defId: "x", expiry: 15 }], { tick: 10, turnsPerRound: 3 })[0].after)` = `[3, 8]`
- F2 @ `durationChanges` : An effect with no end is not touched.
  - run `durationChanges({ set: "1◈", effects: ["x"] }, [{ defId: "x", expiry: null }], { tick: 0, turnsPerRound: 3 })` = `[]`
