---
file: module/domain/base-attack.mjs
sha: 368eceeae578b698
runs: everywhere; pure (layer domain)
---
# module/domain/base-attack.mjs

Base Attack, derived from STR and MAG. The table beats the figure on the sheet.

## Does

For each component: the parameter's Rank, moved by granted steps (High Rank Master, Region), is looked up in its table. A
Unit with no such parameter, a summon or platform, keeps its authored figure. A permanent penalty is then subtracted, not
written into the figure, because the derivation runs at every preparation and would undo a write. Never below 0.

## Holds

- `baseAttackFor(sheet)` : a Servant's `{str, mag}`, from `parameters`, `grantedSteps`, `baseAttack`, `baseAttackPenalty`.
- `penalizedBaseAttack(baseAttack, penalty)` : the same subtraction for a Unit whose figure is written: a Master, a summon.

## Connects

- import module/domain/rank.mjs : reads and moves the parameter's Rank
- import module/domain/tables.mjs : `baseAttackStrByStr`, `baseAttackMagByMag`
