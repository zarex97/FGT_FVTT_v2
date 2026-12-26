# File Clauses: module/rules/relationships.mjs

- F1 @ `overpowerCheck` : Only a Servant against a Master, and Def Up lowers the chance.
  - run ``[["servant", "master", []], ["servant", "master", ["defUp"]], ["servant", "servant", []], ["servant", "master", ["shield"]]].map(([a, d, effects]) => overpowerCheck({ kind: a }, { kind: d, effects }).chance)`` = `[50, 40, 0, 0]`
- F2 @ `onMasterDefeated` : No clock stays; a clock at 0 ends it, but for a High Rank Master's extra Round.
  - run ``[[null, false], [0, false], [0, true]].map(([sustainability, highRankMaster]) => onMasterDefeated({ id: "s", kind: "servant", sustainability }, { highRankMaster }).at(-1).kind)`` = `["lockModes", "defeat", "resource"]`
- F3 @ `multiServantTax` : Advanced takes 25 once, Normal 20 for each Servant past the first.
  - run ``["advanced", "normal"].map((ruleset) => multiServantTax({ id: "m" }, [1, 2, 3].map(() => ({ turnState: { acted: true } })), { ruleset })[0].delta)`` = `[-25, -40]`
- F4 @ `actedWeight` : Two twins weigh as one Servant.
  - run `actedWeight([0.5, 0.5].map((unitWeight) => ({ turnState: { acted: true }, linkedGroup: { unitWeight } })))` = `1`
