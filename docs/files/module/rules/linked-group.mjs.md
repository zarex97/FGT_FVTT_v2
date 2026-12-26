---
file: module/rules/linked-group.mjs
sha: cc98e1ef4c999ed9
runs: pure (layer rules)
---
# module/rules/linked-group.mjs

One Servant who is several Units: linked twins, and a legion.

## Does

For twins it settles the distance to the nearest partner, whether the leash is broken, and which partners satisfy the ZON. A
partner off the board binds nobody. For a legion it works out who is on the field and who is in reserve, from the Master's pool,
how a price is split, and where a body may be deployed. Must run before the ZON pass. Distances are anchor to anchor.

## Holds

- `partnersOf`, `partnerDistance` : null with no partner. `leashBroken`, `unitWeight(unit)` : 1 unless stated.
- `annotateLinkedGroups(units, board)` : `partnerIds`, `partnerDistance`, `leashBroken`, `zonPartnerIds`.
- `annotateLegions(units, pools)` : `unit.legion`. `deployable(legion)`, `legionPrice(legion, price)`, `bodyName(label, number)`.
- `deployPanels(board, factionId)` : its half of the board in a Great Holy Grail War, else within 2 panels of its Home Base.

## Connects

- import module/domain/geometry.mjs : distance
