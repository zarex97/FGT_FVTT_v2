# File Clauses: module/apps/actor-sheet/present.mjs

- F1 @ `ticksLabel` : Turns are said in Rounds, with a fraction.
  - run `[ticksLabel(3, 3), ticksLabel(4, 3), ticksLabel(2, 3), ticksLabel(0, 3)]` = `["1◈", "1⅓◈", "⅔◈", ""]`
- F2 @ `resourceBar` : No maximum means it cannot be harmed.
  - run `[resourceBar({ value: 1, max: null }).undamageable, resourceBar({ value: 3, max: 4 }).pct]` = `[true, 75]`
- F3 @ `rankSegments` : E fills one of six and EX all.
  - run `["E", "B+", "EX", "—"].map((r) => rankSegments(r).filter(Boolean).length)` = `[1, 4, 6, 0]`
- F4 @ `abilityCost` : A Free Servant pays with its own clock.
  - run `abilityCost({ kind: "sustainability", amount: 2 }, null, { sustainability: 1 }).affordable` = `false`
