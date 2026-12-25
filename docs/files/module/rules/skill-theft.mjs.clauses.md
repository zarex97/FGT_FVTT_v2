# File Clauses: module/rules/skill-theft.mjs

- F1 @ `theftChance` : The terms are added before the floor.
  - run `theftChance({ base: 15 }, [{ value: 30 }, { value: -25 }])` = `20`
- F2 @ `ranksIn` : An EX counts as six and nothing as none.
  - run `["E", "B+", "EX", null].map(ranksIn)` = `[1, 4, 6, 0]`
- F3 @ `outrankedByTwin` : Her own wins a tie.
  - run `outrankedByTwin({ id: "s", system: { slug: "x", rank: "B", stolenFrom: {} } }, [{ id: "o", system: { slug: "x", rank: "B" } }])` = `true`
