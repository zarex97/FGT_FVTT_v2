# File Clauses: module/rules/glass-game.mjs

- F1 @ `glassGameClock` : It fires at the ninth Turn's end with an enemy near, when a Round has three Turns.
  - run `[7, 8].map((ticks) => glassGameClock({ ticks }, [{ relation: "enemy" }]).fires)` = `[false, true]`
- F2 @ `glassGameClock` : An empty ring resets it only at a Round's end.
  - run `[false, true].map((roundEnd) => glassGameClock({ ticks: 4 }, [], { roundEnd }).ticks)` = `[4, 0]`
