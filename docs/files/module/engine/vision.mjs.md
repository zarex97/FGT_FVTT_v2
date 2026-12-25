---
file: module/engine/vision.mjs
sha: d6b2240cfe04c5d0
runs: client (a GM's)
---
# module/engine/vision.mjs

Notes the first time one Unit sees another, and fires `unitFirstSeen`.

## Does

Every Unit is asked as the one who sees, since a move may bring the mover into another's sight. A pair is claimed in memory before
anything is awaited, so two sweeps at once fire once. The claims last as long as the page.

## Holds

- `checkSightings({board})`.

## Connects

- import module/rules/identity.mjs : who is newly seen
- import module/engine/board.mjs, module/engine/war.mjs : the board and the Turn
- import module/engine/scheduler.mjs, module/engine/applier.mjs : fires the event and applies it
