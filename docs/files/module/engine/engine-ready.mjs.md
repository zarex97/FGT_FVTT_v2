---
file: module/engine/engine-ready.mjs
sha: e5750f71a47348ad
runs: client
---
# module/engine/engine-ready.mjs

A promise that resolves once all listeners of the engine are bound.

## Does

Loading the world takes seconds. A Turn that changes in that time is heard by hooks bound first, and they wait here, so its boundary runs late
instead of never.

## Holds

- `whenEngineReady()` : the promise. `markEngineReady()` : resolves it.

## Connects

None.
