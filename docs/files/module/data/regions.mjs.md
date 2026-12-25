---
file: module/data/regions.mjs
sha: cca3e4c94d074799
runs: browser; the test world
---
# module/data/regions.mjs

The four Region behaviours: terrain, Home Base, bounded field, platform.

## Does

Foundry's Region carries areas of the board. Ends are stored as the Tick they end at, never as a countdown.

- **Terrain**: its types and how it ends. An area an effect painted has a `tag`, so it can be erased; one a GM drew has
  none and no sweep touches it. It does not follow its maker unless `followsSource`. `labelOnly` ground counts as its
  types but does nothing at boundaries. `boundToFieldId` ends it with a field. `level` null means every Level.
- **Home Base**: its faction. `isSecondary` for a second one.
- **Bounded field**: geometry, membership, isolation, interior rules and events, upkeep, extension, weaknesses. These are
  untyped objects; the content validator checks them. `passive` fields are never cast; `state` holds who escaped.
- **Platform**: its id and Level.

## Holds

- `TerrainBehavior`, `HomeBaseBehavior`, `NPFieldBehavior`, `PlatformBehavior`.

## Connects

None.
