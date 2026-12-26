# File Clauses: module/engine/cooldown.mjs

- F1 @ `cooldownFor` : Two Rounds are six Turns at three to the Round; a clock from the end of a state does not start now.
  - run `[{ max: "2◈" }, { max: "2◈", countFrom: "deactivation" }].map((cooldown) => cooldownFor({ id: "x", system: { cooldown } }, "u").cooldowns)` = `[[{ actorId: "u", abilityId: "x", ticks: 6 }], []]`
- F2 @ `twinsOf` : It finds the partner's ability by name.
  - run `twinsOf({ id: "a", linkedGroup: { sharedCooldowns: "byName", memberIds: ["b"] }, abilities: [{ id: "1", name: "N" }] }, "1", { units: [{ id: "b", abilities: [{ id: "2", name: "N" }] }] })` = `[{ unitId: "b", abilityId: "2" }]`
