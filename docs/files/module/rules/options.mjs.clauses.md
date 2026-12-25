# File Clauses: module/rules/options.mjs

- F1 @ `rollOptionsFor` : With no attack named, nothing is said of one.
  - run `[...rollOptionsFor({ attacker: { kind: "servant" }, defender: null })].filter((o) => o.startsWith("attack:"))` = `[]`
- F2 @ `rollOptionsFor` : A Rank gives one option per grade it meets, and `B-` meets B.
  - run ``["B-", "D"].map((str) => ownerOptionsOf({ parameters: { str } }).filter((o) => o.startsWith("self:rank:str")).length)`` = `[4, 2]`
- F3 @ `rollOptionsFor` : Everything it says has a shape in the facets.
  - run ``[...rollOptionsFor({ attacker: { id: "a", kind: "servant", parameters: { str: "A" }, effects: ["burn", "burn"], attributes: ["divine"], abilities: [{ slug: "riding", rank: "B", active: true }] }, defender: { id: "b", kind: "master", panel: { i: 0, j: 0 } }, attack: { kind: "normal", range: 3, component: "str" } })].filter((o) => !isEmittableOption(o))`` = `[]`
- F4 @ `antiAttributesOf` : More damage against dragons is Anti-Dragon.
  - run `antiAttributesOf({ direction: "dealt", value: 50, predicate: ["target:attribute:dragon"] })` = `{ dealt: ["dragon"], taken: [] }`
