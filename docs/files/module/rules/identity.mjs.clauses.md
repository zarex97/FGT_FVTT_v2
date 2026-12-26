# File Clauses: module/rules/identity.mjs

- F1 @ `publicNameOf` : A hidden Servant is its Class and Faction; its owner reads the name.
  - run ``((u, b) => [publicNameOf(u, b), publicNameOf(u, b, { isOwner: true })])({ kind: "servant", trueName: "Karna", classContainer: "lancer", faction: "r" }, { factions: [{ id: "r", name: "Red" }] })`` = `["Lancer of Red", "Karna"]`
- F2 @ `publicNameOf` : A legion's body keeps its number while hidden.
  - run `publicNameOf({ kind: "servant", legionNumber: 16, classContainer: "assassin" }, null)` = `"Assassin 16"`
- F3 @ `detectRangeOf` : By Class; a change adds to it, a field caps it, Deafen takes 1, and 1 always stays.
  - run ``[{}, { statDeltas: [{ stat: "detect", value: 3 }] }, { suppressions: [{ scope: "detect", maximum: 1 }], effects: ["deafen"] }].map((x) => detectRangeOf({ kind: "servant", classContainer: "archer", ...x }))`` = `[4, 7, 1]`
- F4 @ `discoverAttempts` : Three a Faction, and a Master does not try.
  - run ``discoverAttempts({ id: "h", concealed: true, faction: "r", panel: { i: 0, j: 0 } }, { units: ["a", "b", "c", "d", "m"].map((id) => ({ id, kind: id === "m" ? "master" : "servant", faction: "b", panel: { i: 0, j: 1 } })) }).map((a) => a.watcherId)`` = `["a", "b", "c"]`
