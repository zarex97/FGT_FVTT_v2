# File Clauses: module/rules/factions.mjs

- F1 @ `normalizeFactions` : An alliance written once holds both ways.
  - run `alliancesOf(normalizeFactions([{ id: "a", allies: ["b", "gone"] }, { id: "b" }]))` = `{ a: ["a", "b"], b: ["b", "a"] }`
- F2 @ `normalizeFactions` : A single player of an old roster is kept.
  - run `normalizeFactions([{ id: "a", userId: "u" }])[0].userIds` = `["u"]`
- F3 @ `createFaction` : A second Faction of one name gets an id of its own.
  - run `createFaction("Red Side", [{ id: "red-side" }]).id` = `"red-side-2"`
