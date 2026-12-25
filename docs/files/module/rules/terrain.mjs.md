---
file: module/rules/terrain.mjs
sha: 65bdd1a746b9a21a
runs: pure (layer rules); used by the tools
---
# module/rules/terrain.mjs

Terrain: what the ground does to whoever stands on it.

## Does

A Unit does not carry terrain; it is in it, so leaving ends it with nothing to remove. Areas that overlap add up. An area lies on one
level; one without a level lies on all. A `labelOnly` area names the ground, and its clauses at a Turn's end do not run. What happens
at a boundary is kept apart from what stands. An effect tied to a terrain is dropped when its bearer is off it.

## Holds

- `TERRAIN` : 22 kinds with their standing effects. `PERIODICS`, `ON_ENTRY` : events.
- `terrainAt(panel, board)`, `terrainAreasAt(panel, board)`, `terrainEffects(unit, board)`, `isPenalty(effect)`.
- `annotateTerrain(units, board)` : writes `terrain`, `terrainEffects`, `modifiers`. `leftTerrainEffects(instances, panel, board)`.
- `terrainPeriodics(units, board, when)`, `terrainOnEntry(unit, panel, board)`, `terrainConversions(args)` : fire on a Forest or a Meadow.

## Connects

- import module/rules/granted.mjs : a Unit that ignores terrain
- import module/domain/geometry.mjs : is it this panel
