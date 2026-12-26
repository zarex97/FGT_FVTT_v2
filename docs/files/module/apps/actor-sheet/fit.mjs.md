---
file: module/apps/actor-sheet/fit.mjs
sha: 7347f9cb31dbd27d
runs: client
---
# module/apps/actor-sheet/fit.mjs

Works out how large a sheet must open to show all it holds.

## Does

It only grows, never past the screen, and moves back on it when it would hang over an edge.

## Holds

- `fittedPosition({position, overflow, viewport, margin})` : null when it fits. `overflowOf(element)`.

## Connects

None.
