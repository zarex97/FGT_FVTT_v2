---
file: module/engine/held-object.mjs
sha: 107bd2d961e189f7
runs: client (the GM's)
---
# module/engine/held-object.mjs

Destroys an object a Unit holds, such as Prelati's Spellbook, and runs what follows.

## Does

The mark of its loss lands, the summons it names leave, and a die may change the holder's form. One card says all of it. An object already
marked is left alone.

## Holds

- `destroyHeldObject(holderId, specId, {attackerId})`.

## Connects

- import module/engine/board.mjs, module/engine/public-identity.mjs : the holder and its public name
- import module/engine/intents.mjs, module/engine/applier.mjs : the mark and the dismissals
- late-import module/engine/transform.mjs : may it change form, and the change
