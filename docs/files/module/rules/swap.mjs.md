---
file: module/rules/swap.mjs
sha: fecef416f44081b5
runs: pure (layer rules)
---
# module/rules/swap.mjs

Where two Units who trade places land, also when one of them is large.

## Does

One panel for one panel is a plain trade. A larger partner is put so that it covers the mover's panel, keeping most of its old
place and staying on the board. The mover takes the nearest panel it left free. Others under it are knocked back.

## Holds

- `swapPlan(mover, partner, board)` : `{mover, partner, partnerPanels, knockback}`, or null when the partner fits nowhere.

## Connects

- import module/domain/geometry.mjs : bounds and distance
- import module/rules/movement.mjs : `knockbackPlan`
