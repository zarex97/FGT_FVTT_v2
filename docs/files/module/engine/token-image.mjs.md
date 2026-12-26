---
file: module/engine/token-image.mjs
sha: 7c76864ab5817a02
runs: client (a GM's)
---
# module/engine/token-image.mjs

Puts the public picture of a Unit on its token and on every one already placed.

## Does

A token has one picture for everybody, so a hidden Servant shows its Class picture to its owner too.

## Holds

- `TokenImage` : `attach()`. `publicImageOf` : passed on.

## Connects

- hear @hook updateActor : when the picture, the default picture or the reveal changes
- import module/engine/public-identity.mjs : which picture
- import module/engine/token-sync.mjs : every placed token
