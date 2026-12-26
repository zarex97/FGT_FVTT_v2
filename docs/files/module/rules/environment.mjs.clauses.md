# File Clauses: module/rules/environment.mjs

- F1 @ `roundPhase` : An override holds for its own Round alone.
  - run ``[1, 2, 3].map((round) => roundPhase({ round, opening: "day", override: { round: 1, phase: "night" } }))`` = `["night", "night", "day"]`
- F2 @ `roundPhase` : Without a cycle there is no phase.
  - run `roundPhase({ round: 1, cycle: false })` = `"none"`
- F3 @ `grailContest` : A claimant needs one full Round beside it, with no other Faction within 2.
  - run ``((s, ...units) => { const a = grailContest(s, units); return [a.claimedBy, grailContest({ ...s, contest: a.contest }, units).claimedBy]; })({ materialized: true, position: { i: 0, j: 0 } }, { id: "u", faction: "r", panel: { i: 0, j: 1 } })`` = `[null, "u"]`
  - run ``grailContest({ materialized: true, position: { i: 0, j: 0 } }, [{ id: "u", faction: "r", panel: { i: 0, j: 1 } }, { id: "e", faction: "b", panel: { i: 0, j: -2 } }]).contest`` = `{}`
- F4 @ `checkVictory` : A destroyed Grail leaves no winner, whoever held it.
  - run `checkVictory({ grail: { destroyed: true, contest: { u: { unitId: "u", roundsHeld: 1 } } }, units: [{ id: "u", faction: "r", health: 10 }] })` = `{ outcome: "noWinner", faction: null }`
- F5 @ `attackForbiddenThisRound` : The first Round forbids Attacks, but for the Mark.
  - run `["attack", "np", "mark", "move"].map((a) => attackForbiddenThisRound(a, 1))` = `[true, true, false, false]`
- F6 @ `endOfRoundHomeBase` : One who fought there gets nothing back.
  - run ``[false, true].map((combatInBaseThisRound) => endOfRoundHomeBase([{ id: "u", faction: "r", panel: { i: 0, j: 0 }, homeBase: { consecutiveRounds: 1, combatInBaseThisRound } }], { zones: { h: { faction: "r", panels: [{ i: 0, j: 0 }] } } }).length)`` = `[2, 0]`
