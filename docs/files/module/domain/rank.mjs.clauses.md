# File Clauses: module/domain/rank.mjs

- F1 @ `Rank` : The same Rank is the same object.
  - run `Rank.parse("a+") === Rank.of("A", 1)` = `true`
- F2 @ `Rank` : One step from D is D+, one grade from D is C.
  - run `[Rank.parse("D").step(1).toString(), Rank.parse("D").stepGrade(1).toString()]` = `["D+", "C"]`
- F3 @ `Rank` : A step past ++ goes into the next grade's `--`, one past the scale stays.
  - run `[Rank.parse("B++").step(1).toString(), Rank.parse("EX++").step(5).toString()]` = `["A--", "EX++"]`
- F4 @ `Rank` : Unranked cannot be compared.
  - run `[Rank.compare(null, Rank.parse("E")), Rank.gte(null, Rank.parse("E")), Rank.gte(null, null, true)]` = `[null, false, true]`
- F5 @ `Rank` : A dash alone is unranked, and a mixed modifier is an error.
  - run `Rank.parseOrNull("-")` = `null`
  - run `Rank.parse("A+-")` throws `Cannot parse rank`
