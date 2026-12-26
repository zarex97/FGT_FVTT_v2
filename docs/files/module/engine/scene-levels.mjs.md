---
file: module/engine/scene-levels.mjs
sha: 61e6774c8629330d
runs: client (the GM's)
---
# module/engine/scene-levels.mjs

Gives a platform its own level of the scene, moves Units up and down, and takes it all away.

## Does

A new level lies above every other. A level is never deleted while a token stands on it. Falling apart goes in this order: what it gave its owner,
the riders down to the ground, the level, the platform itself. Levels whose platform is gone are swept when the next one is made.

## Holds

- `nextBand(levels, height)`, `levelOf(platform, scene)`, `groundLevel(scene)`, `createLevel(platform, scene)`, `destroyLevel(platform, scene)`, `sweepOrphanLevels(scene)`.
- `moveToLevel(unitIds, platform, scene)`, `scatterToGround(platform, scene)`, `dropToGround(unitId, scene)`, `teardown(platform, scene)`, `reverseOwnerEffects(platform)`.

## Connects

- import module/engine/board.mjs, module/engine/io.mjs : the Unit, moves its token
