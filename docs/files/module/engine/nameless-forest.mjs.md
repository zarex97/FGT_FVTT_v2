---
file: module/engine/nameless-forest.mjs
sha: 5a80ec2dd0a87280
runs: client (the GM's)
---
# module/engine/nameless-forest.mjs

The roll to leave Nursery Rhyme's Nameless Forest, and the cards of that roll and of the death roll.

## Does

Once a Turn a caught Unit may make a Luck Check. A success takes all Tokens and the mark, and gives 10% resistance. Nothing lost is given back. The
try is spent either way.

## Holds

- `attemptForestEscape(unitId)` : `{ok, success, result}` or a reason. `escapeLine(entry, nameOfUnit, t)`, `postEscape(entry)`.
- `deathRollLine(entry, nameOfUnit, t)`, `postDeathRoll(entry)`.

## Connects

- import module/rules/nameless-forest.mjs, module/rules/checks.mjs, module/domain/tables.mjs, module/domain/rank.mjs : may it try, and the check
- import module/engine/board.mjs, module/engine/intents.mjs, module/engine/applier.mjs, module/engine/war.mjs : the board, the writes, the War's GM
- late-import module/engine/roll-adjust.mjs, module/engine/public-identity.mjs, module/engine/board.mjs : a granted change of the roll, and names
