---
file: module/engine/roll-adjust.mjs
sha: 8aa7dca737afbfd9
runs: client (the GM's)
---
# module/engine/roll-adjust.mjs

Lets a player move a roll their Unit has just made outside combat, by a granted amount (Hundred-Faced Hassan, up to 3).

## Does

The roll is shown first. The answer is cut to what was granted, whatever the window sent.

## Holds

- `adjustmentFor(unit, check)` : how far, or 0. `offerRollAdjustment(unit, roll, {check, label})` : `{roll, delta}`.

## Connects

- import module/engine/ask.mjs, module/engine/board.mjs : asks the owner
