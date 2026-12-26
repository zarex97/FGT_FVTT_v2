# File Clauses: module/rules/roll-table.mjs

- F1 @ `entriesFor` : A face rolled twice applies twice.
  - run `entriesFor({ 6: { effects: [] } }, [6, 6]).length` = `2`
- F2 @ `entriesFor` : An `all` row applies the others once, instead of what was rolled.
  - run `entriesFor({ 1: { n: 1 }, 2: { n: 2 }, 4: { all: true } }, [4, 1]).map((e) => e.entry.n)` = `[1, 2]`
- F3 @ `entriesFor` : `magnitudeIsCount` lands once, as strong as the count.
  - run `entriesFor({ 6: { magnitudeIsCount: true, effects: [{ id: "d" }] } }, [6, 6, 6]).map((e) => e.entry.effects[0].magnitude)` = `[3]`
- F4 @ `rollFaces` : An unknown word in `duplicates` is refused.
  - run `await rollFaces({ duplicates: "skip" }, async () => 1, { count: 1, faces: 6 })` throws `must be one of twice, reroll`
