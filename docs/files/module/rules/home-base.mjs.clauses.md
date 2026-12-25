# File Clauses: module/rules/home-base.mjs

- F1 @ `homeBaseRects` : On a board of 13 each side has 39 panels, at the top and at the bottom.
  - run `homeBaseRects("greatHolyGrailWar", [{ id: "a" }, { id: "b" }], { rows: 13, columns: 13 }).map((b) => [b.offsets.length, b.offsets[0].i])` = `[[39, 0], [39, 10]]`
- F2 @ `homeBaseRects` : A great War with three sides is refused.
  - run `homeBaseRects("greatHolyGrailWar", [{}, {}, {}], { rows: 13, columns: 13 })` throws `has two sides`
- F3 @ `homeBaseRects` : Around the edge no two shares differ by more than one panel, and no panel is given twice.
  - run `` (() => { const b = homeBaseRects("holyGrailWar", ["a", "b", "c", "d", "e", "f", "g"].map((id) => ({ id })), { rows: 25, columns: 25 }).map((x) => x.offsets); const n = b.map((x) => x.length); return [Math.max(...n) - Math.min(...n) <= 1, new Set(b.flat().map((p) => `${p.i},${p.j}`)).size === b.flat().length]; })() `` = `[true, true]`
