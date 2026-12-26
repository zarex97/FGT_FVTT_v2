---
file: module/rules/revival.mjs
sha: 64df0d911e130295
runs: pure (layer rules)
---
# module/rules/revival.mjs

Coming back from 0 Health: which revival answers a defeat, and how much it restores.

## Does

Sources are sorted by priority and the first one that may act is used. A source may be stopped by its charges, a cooldown, Health not
restored since, a die, where the Unit stands, who killed it, a requirement, or a player who was not asked. The caller rolls. A
source restores a flat amount, else a share of the maximum, else dice. Only a cascading one (God Hand) loses the excess damage from
what it restores, and may use more charges for it.

## Holds

- `REVIVAL_PRIORITY`. `availableRevivals(unit, rolls, {killer})`, `resolveRevival({unit, overkill, rolls, killer})`, `pendingRevivalRolls(unit)`.
- `missedRevivalChances(unit, rolls)`, `heldRevivals(unit, rolls, {killer})` : with `cooldown` or `healthNotRestored`.
- `attackIdentity(attack, attackerId, {counter})`, `identityOfProcess(process, attack)`, `recordedAttack(unit, identity)` : attacks that cannot defeat it again.
- `poolRestores(unit, pools)` : Agility and Luck.

## Connects

- import module/domain/health.mjs : the mark of Health restored
- import module/rules/items.mjs : requirements
- import module/rules/predicate.mjs, module/rules/options.mjs : where it stands, and who killed it
