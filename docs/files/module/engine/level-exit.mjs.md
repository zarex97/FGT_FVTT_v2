---
file: module/engine/level-exit.mjs
sha: ac57a9cebaf8492b
runs: client
---
# module/engine/level-exit.mjs

Moves a client to another Level when the one it looks at is deleted.

## Does

It goes to the Level of the token it had selected, or to the ground. The viewed Level and the selected token are remembered, since both
are gone when the deletion is heard.

## Holds

- `exitLevelFor(args)` : a Level id, or null to stay. `LevelExit` : `attach()`.

## Connects

- hear @hook canvasReady, @hook controlToken : what is viewed and selected
- hear @hook deleteLevel : leaves it
