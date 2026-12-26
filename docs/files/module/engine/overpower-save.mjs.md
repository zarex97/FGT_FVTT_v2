---
file: module/engine/overpower-save.mjs
sha: a900aabd44875071
runs: client (the GM's)
---
# module/engine/overpower-save.mjs

Offers a Master a Luck Check before the coin that could defeat it.

## Does

Not offered when the difficulty has no Luck Checks, a rule bars them, or no Luck is left. It costs 1 Luck, passed or not.

## Holds

- `offerOverpowerSave(master, board)` : `{success, roll, total, target, before, after, spend}` or null. `saveOnCard(save)`.

## Connects

- import module/rules/checks.mjs, module/rules/difficulty.mjs, module/rules/bounded-fields.mjs : the check, and whether there is one
- import module/engine/ask.mjs, module/engine/board.mjs, module/engine/intents.mjs : asks the owner, spends the Luck
