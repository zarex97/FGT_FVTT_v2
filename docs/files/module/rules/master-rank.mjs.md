---
file: module/rules/master-rank.mjs
sha: f7125d9296dea810
runs: pure (layer rules)
---
# module/rules/master-rank.mjs

A Master's tier, High, Low or Rankless, and what it buys.

## Does

A and B are High, C and D Low. Blank or unreadable is Rankless, a state with rules of its own: it pays the cheaper column, as
High does, but earns none of High's gains.

## Holds

- `tierOf(master)`, `isHighRank`, `isRankless`, `paysHighColumn` : High and Rankless.
- `grantBudget(master)` : how many Parameter steps it may give its Servant: 1 for High. `HIGH_GRADES`.

## Connects

- import module/domain/rank.mjs : reads the letter
