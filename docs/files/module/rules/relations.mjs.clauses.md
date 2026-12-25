# File Clauses: module/rules/relations.mjs

- F1 @ `relationOf` : A charmed Unit is its charmer's ally and its own side's enemy.
  - run `["a", "b"].map((faction) => relationOf({ id: "x", faction }, { id: "y", faction: "a", actingFactionId: "b" }, {}))` = `["enemy", "ally"]`
- F2 @ `relationOf` : An alliance counts, and a Unit of no Faction is neutral.
  - run `[relationOf({ id: "x", faction: "a" }, { id: "y", faction: "b" }, { alliances: { a: ["a", "b"] } }), relationOf({ id: "x", faction: "a" }, { id: "y", faction: null }, {})]` = `["ally", "neutral"]`
- F3 @ `guardsOf` : Only the Servant under contract guards, not any on the side.
  - run `guardsOf({ id: "m", faction: "a" }, { units: [{ id: "s", kind: "servant", faction: "a", masterId: "m" }, { id: "t", kind: "servant", faction: "a", masterId: "n" }, { id: "d", kind: "servant", faction: "a", masterId: "m", defeated: true }] }).map((u) => u.id)` = `["s"]`
