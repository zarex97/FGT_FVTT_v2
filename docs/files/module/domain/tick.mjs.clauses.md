# File Clauses: module/domain/tick.mjs

- F1 @ `ticks` : A span reads the War's length of a Round.
  - run `[ticks("1◈+⅔◈", { turnsPerRound: 3 }), ticks("1◈+⅔◈", { turnsPerRound: 8 })]` = `[5, 13]`
- F2 @ `roundsToTicks` : A span never rounds to nothing.
  - run `[ticks("½◈", { turnsPerRound: 3 }), roundsToTicks(1 / 3, 2), roundsToTicks(0, 3)]` = `[1, 1, 0]`
- F3 @ `roundsToTicks` : A cut rounds as a growth does.
  - run `[roundsToTicks(-2.5, 3), roundsToTicks(2.5, 3)]` = `[-7, 7]`
- F4 @ `resolveTicks` : What ends by an event or by use has no count of Turns.
  - run `["permanent", "until x", "3 times"].map((s) => ticks(s, { turnsPerRound: 3 }))` = `[Infinity, Infinity, Infinity]`
- F5 @ `parseTick` : An unknown form is an error.
  - run `parseTick("soon")` throws `Cannot parse duration`
- F6 @ `expiryReached` : It is reached at its own Tick, and a missing one never.
  - run `[expiryReached(5, 5), expiryReached(6, 5), expiryReached(null, 5), expiryReached(Infinity, 5)]` = `[true, false, false, false]`
- F7 @ `parseTick` : An event keeps its capitals, since it is matched exactly.
  - run `parseTick("until zeroSailEnds").event` = `"zeroSailEnds"`
