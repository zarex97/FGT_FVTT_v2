# File Clauses: module/engine/turn-order.mjs

- F1 @ `resolveTurnOrder` : Ties are named and the GM is last.
  - run ``resolveTurnOrder([{ id: "gm", roll: 20 }, { id: "a", roll: 5 }, { id: "b", roll: 5 }, { id: "c", roll: 9 }], { gmId: "gm" })`` = `{ order: ["c", "a", "b", "gm"], contested: [["a", "b"]] }`
- F2 @ `applyDelay` : Those who have played keep their place.
  - run `applyDelay(["a", "b", "c", "gm"], "b", 1, ["a"], "gm")` = `["a", "c", "b", "gm"]`
- F3 @ `breakTie` : Only the tied places change.
  - run `breakTie(["c", "a", "b"], [{ id: "a", roll: 1 }, { id: "b", roll: 6 }]).order` = `["c", "b", "a"]`
