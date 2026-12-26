# File Clauses: module/rules/miss.mjs

- F1 @ `missChance` : Blind is 80, 40 with Clairvoyance, 0 with an active Eye of the Mind.
  - run ``[[], ["self:skill:clairvoyance"], ["self:skill:clairvoyance", "self:skillActive:eyeOfTheMind"]].map((o) => missChance({ effects: ["blind"] }, new Set(o)))`` = `[80, 40, 0]`
- F2 @ `missChance` : None of that helps against Drowning.
  - run `missChance({ effects: ["drowning", "blind"] }, new Set(["self:skillActive:eyeOfTheMind"]))` = `80`
- F3 @ `nullifiedBy` : It needs the distance and the component both.
  - run ``["str", "mag"].map((component) => Boolean(nullifiedBy({ panel: { i: 0, j: 0 }, attackNullifiers: [{ minDistance: 4, component: "str" }] }, { panel: { i: 4, j: 0 } }, { component })))`` = `[true, false]`
