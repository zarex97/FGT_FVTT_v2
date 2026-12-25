# File Clauses: module/rules/contract.mjs

- F1 @ `rollsRequired` : EX and A+ forbid, A is 4, B is 3, others 2, and no Rank is 2.
  - run ``["EX", "A+", "A", "B", "C", null].map((rank) => rollsRequired({ abilities: [{ slug: "independentAction", rank }] }, true))`` = `[Infinity, Infinity, 4, 3, 2, 2]`
- F2 @ `contractOutcome` : Every die must succeed, and three Command Spells come with it.
  - run ``[[5, 6], [5, 4]].map((r) => contractOutcome({ ok: true, rolls: 2, succeedsOn: [5, 6], contractorId: "m", servantId: "s" }, r)).map((o) => o.success ? o.descriptors[1].count : o.reason)`` = `[3, "rollFailed"]`
- F3 @ `canAttemptContract` : The Servant itself does not count as the enemy that is near.
  - run ``canAttemptContract({ id: "m", kind: "master", factionId: "r", panel: { i: 0, j: 0 } }, { id: "s", factionId: "b", panel: { i: 0, j: 1 } }, { units: [{ id: "s", factionId: "b", panel: { i: 0, j: 1 } }] })`` = `{ ok: true }`
- F4 @ `CONTRACT_REFUSALS` : It lacks `refusesContract`, which `canAttemptContract` gives.
  - run `CONTRACT_REFUSALS.includes("refusesContract")` = `false`
- F5 @ `canAttemptContract` : It refuses with that word all the same.
  - has `reason: "refusesContract"`
