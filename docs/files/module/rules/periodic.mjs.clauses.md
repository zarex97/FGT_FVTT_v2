# File Clauses: module/rules/periodic.mjs

- F1 @ `periodicOf` : Poison doubles with its stage.
  - run `[1, 2, 3].map((stage) => periodicOf({ periodic: { when: "roundEnd", amount: 20, scaling: "doubling" } }).amount({ stage }))` = `[20, 40, 80]`
- F2 @ `periodicDue` : With no `every` it is due each time; with one, from the Turn it landed.
  - run `[[{}, 0], [{ every: "2 turns" }, 5], [{ every: "2 turns" }, 6]].map(([s, t]) => periodicDue(s, { appliedTick: 5 }, t, 3))` = `[true, true, false]`
