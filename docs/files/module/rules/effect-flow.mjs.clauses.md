# File Clauses: module/rules/effect-flow.mjs

- F1 @ `entryOf` : The inner effect wins, and a key not on the list is dropped.
  - run `entryOf({ effect: { id: "burn", magnitude: 5 }, magnitude: 9, duration: "1◈", colour: "red" })` = `{ id: "burn", magnitude: 5, duration: "1◈" }`
- F2 @ `transferEffect` : The expiry travels, moved by the difference of the two clocks.
  - run ``transferEffect({ id: "e", expiry: 20, chance: 50 }, { id: "a", pausedTicks: 2 }, { id: "b", pausedTicks: 5 })[1].effect`` = `{ id: "e", expiry: 23, bypassChanceModifiers: true }`
- F3 @ `removeStages` : It says only what it took.
  - run ``((r) => [r.removed, r.event.stageDelta])(removeStages({ defId: "curse", stage: 1 }, 2))`` = `[true, -1]`
- F4 @ `chanceOf` : A chance per panel with no known distance is 0.
  - run `[chanceOf({ chancePerPanel: 5 }, { distance: 6 }), chanceOf({ chancePerPanel: 5 }), chanceOf({ chance: 40 }), chanceOf({})]` = `[30, 0, 40, null]`
- F5 @ `canUndo` : A Move may be undone until the Turn ends, and what is unknown never.
  - run ``[[{ kind: "move" }, {}], [{ kind: "move" }, { turnEnded: true }], [{ kind: "dance" }, {}]].map(([a, c]) => canUndo(a, c).ok)`` = `[true, false, false]`
- F6 @ `ENTRY_KEYS` : There are 38.
  - run `Object.keys(ENTRY_KEYS).length` = `38`
