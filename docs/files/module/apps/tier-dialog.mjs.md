---
file: module/apps/tier-dialog.mjs
sha: 0a1cf65168cc0192
runs: client
---
# module/apps/tier-dialog.mjs

Asks at which Rank an ability is used, such as Gate of Babylon.

## Does

Each Rank is shown with its multiplier, flat damage, clock and price. One that the gate would refuse is shown and cannot be picked.

## Holds

- `pickTier(actor, ability)` : its number, or null.

## Connects

- import module/engine/press-gate.mjs, module/rules/tiers.mjs : may it be used, what each Rank is
