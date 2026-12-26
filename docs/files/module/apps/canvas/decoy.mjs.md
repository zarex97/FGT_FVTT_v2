---
file: module/apps/canvas/decoy.mjs
sha: eba44289ef4662d9
runs: client
---
# module/apps/canvas/decoy.mjs

A Tile that may be the stand-in body of a ghost, and is then shown to those it deceives only.

## Does

Every other Tile is Foundry's own. The Unit's owners do not see the body, since they see the ghost. The GM sees both.

## Holds

- `FGTTile` : its `isVisible`.

## Connects

- import module/engine/feigned-defeat.mjs : whose body it is
