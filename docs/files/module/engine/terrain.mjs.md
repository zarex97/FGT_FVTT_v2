---
file: module/engine/terrain.mjs
sha: fc21a3d68b8d4d50
runs: client (the War's GM)
---
# module/engine/terrain.mjs

Paints, moves and removes areas of terrain, as Regions on the scene.

## Does

An area has a tag, and painting the tag again replaces it. It ends at its tick, with the effect that made it, or with its field. When ground goes,
so do the effects it held on Units. An area that follows a Unit keeps its first end. A GM's own Region has no end and is left alone.

## Holds

- `Terrain` : `attach()`. `paintTerrain(spec)` : `{ok, regionId}`. `clearTerrain(tag, {sweep})`, `clearTerrainBoundTo(fieldId, {sweep})`, `expireTerrain(tick, {sweep})`.
- `repaintFollowing(unitId, panel)`, `removeTerrainType(type, panels)`, `dropLeftTerrainEffects(actor, panel, board)`, `dropStrandedTerrainEffects()`, `terrainRegionsFor(tag)`, `terrainDataOf(spec, expiry)`.

## Connects

- hear @hook deleteActiveEffect : the effect that painted it is gone
- import module/domain/tick.mjs, module/domain/geometry.mjs, module/rules/terrain.mjs : when, which panels, which effects
- import module/engine/board.mjs, module/engine/war.mjs : the Units, the War's GM
