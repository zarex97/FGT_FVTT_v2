# File Clauses: module/rules/zon.mjs

- F1 @ `zonRadius` : Caster is 5, Assassin 4, the others 2.
  - run ``["caster", "assassin", "saber", "ruler"].map((c) => zonRadius({ servantClasses: [c] }, null))`` = `[5, 4, 2, 2]`
- F2 @ `zonRadius` : Bonuses that do not stack give the largest; the others add.
  - run ``zonRadius({ servantClasses: ["assassin"], zonBonuses: [{ value: 3 }, { value: 1, stacks: true }] }, null)`` = `6`
- F3 @ `zonRadius` : A Servant who is a Master gives no floor.
  - run ``["master", "servant"].map((kind) => zonRadius({ servantClasses: ["rider"] }, { kind, zon: 6 }))`` = `[6, 2]`
- F4 @ `zonStatus` : A free Servant is never outside.
  - run ``["bound", "free"].map((contract) => zonStatus({ id: "s", kind: "servant", contract, masterId: "m", panel: { i: 9, j: 0 }, servantClasses: [] }, { units: [{ id: "m", kind: "master", panel: { i: 0, j: 0 } }] }).outside)`` = `[true, false]`
