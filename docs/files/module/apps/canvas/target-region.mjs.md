---
file: module/apps/canvas/target-region.mjs
sha: 420f63c4fcd6a923
runs: client
---
# module/apps/canvas/target-region.mjs

Puts the area somebody aims at on the scene as a Region while they decide, and takes it away.

## Does

A player's client asks the GM's to make it. If that fails the aim goes on without a picture. Any left from a lost session is swept by the GM.

## Holds

- `showArea(panels, {name, color})` : its id. `discardArea(regionId)`, `sweepTransientRegions()`. `gridShape` : passed on.

## Connects

- ask @operation createTargetRegion, @operation deleteTargetRegion : on the GM's client
- import module/domain/geometry.mjs : panels as a shape
- late-import module/net/socket.mjs : the question
