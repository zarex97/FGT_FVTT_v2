---
file: module/engine/token-footprint.mjs
sha: d3caeaeed5e5057f
runs: client; a GM's writes
---
# module/engine/token-footprint.mjs

Keeps a token as many panels wide as its Unit is.

## Does

A new token is made in the right size. When a Unit grows, its owner picks the corner that stays, or it grows about its centre, and the Units in
the way are pushed off. When it shrinks it may be asked where. One resize at a time for a Unit.

## Holds

- `TokenFootprint` : `attach()`. `footprintSize(actor)` : `{width, height}` or null. `centredOrigin(old, size, bounds)`.

## Connects

- hear @hook preCreateToken, @hook updateActor, @hook updateItem, @hook updateToken : when the size may change
- hear @hook createActiveEffect, @hook updateActiveEffect, @hook deleteActiveEffect : a stock changes the size and nothing else says so
- import module/domain/token-place.mjs, module/engine/token-sync.mjs : where a token stands, which there are
- late-import module/engine/{board,movement-hooks,ask}.mjs, module/rules/movement.mjs : who is in the way, the push, the corner
