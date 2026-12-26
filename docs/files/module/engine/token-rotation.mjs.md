---
file: module/engine/token-rotation.mjs
sha: 87722bff7855fbd0
runs: client
---
# module/engine/token-rotation.mjs

Keeps the picture of every token upright, since facing is a field of ours and Foundry's turning would show another way.

## Does

New tokens are locked as they are made. Tokens already placed are locked once at load, on every scene, by a GM's client.

## Holds

- `TokenRotation` : `attach()`, `lockExisting()`.

## Connects

- hear @hook preCreateToken : sets `lockRotation`
