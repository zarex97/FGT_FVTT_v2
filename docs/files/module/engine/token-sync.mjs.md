---
file: module/engine/token-sync.mjs
sha: 77092932f88be760
runs: client
---
# module/engine/token-sync.mjs

Every live token of an actor, on every scene.

## Does

Foundry has two lists: one covers only the open scene, the other still holds deleted tokens. This takes the second and drops the dead.

## Holds

- `placedTokensOf(actor)` : a generator of TokenDocuments.

## Connects

None.
