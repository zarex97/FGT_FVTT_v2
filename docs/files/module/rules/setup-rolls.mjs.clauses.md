# File Clauses: module/rules/setup-rolls.mjs

- F1 @ `servantSetupPlan` : Health has no die, and EX Agility rolls another one.
  - run ``["B", "EX"].map((agi) => servantSetupPlan({ parameters: { agi, end: "B", luc: "B" } }).lines.map((l) => l.roll?.formula ?? null))`` = `[[null, "1d2", "1d4"], [null, "1d4", "1d4"]]`
- F2 @ `resolveSetupPlan` : In `coinFlip` the Base Attack follows the Rank the coin gave.
  - run ``[1, 2].map((rank) => resolveSetupPlan(masterSetupPlan({}, { mode: "coinFlip" }), { rank }).filter((l) => ["rank", "baseAttackMag"].includes(l.id)).map((l) => l.value))`` = `[["A", 125], ["C", 100]]`
- F3 @ `resolveSetupPlan` : A coin may take the roll away.
  - run ``[false, true].map((maxHealth) => resolveSetupPlan(masterSetupPlan({}), { maxHealth: 80 }, { maxHealth })[0].value)`` = `[330, 170]`
- F4 @ `needsSetupRolls` : A stated Rank with a maximum of 0 has not been rolled.
  - run ``[0, 14].map((max) => needsSetupRolls({ parameters: { agi: "B" }, agility: { max } }))`` = `[true, false]`
