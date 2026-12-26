---
file: module/domain/rank.mjs
sha: c5c72c745de3886b
runs: everywhere; pure (layer domain)
---
# module/domain/rank.mjs

`Rank`: E to EX with + and -, parsed, compared and moved. Unranked is null, never a low Rank.

## Does

- Each Rank exists once, so `===` compares.
- Order: the grade first, then the steps. A+ is above A and below EX.
- `step(n)` walks a ladder of five places a grade (`--` to `++`) and runs on into the next grade. `stepGrade(n)` moves whole
  grades and keeps the modifier. "Increased by one Rank" is `stepGrade`; a Region's bonus is `step`. Both stop at the ends.
- Comparing with null gives null, so that a caller must say what unranked means in its rule.

## Holds

- `Rank` : `of(grade, steps)`, `parse(text)` (strict), `parseOrNull(text)` (`-` and empty are unranked), `compare`,
  `gte(a, b, whenIncomparable)`, `equals`; `grade`, `steps`, `ordinal`, `step`, `stepGrade`, `toString`.
- `STEP_WEIGHT` : 100 places between grades in `ordinal`.

## Connects

- import module/domain/enums.mjs : the grades
