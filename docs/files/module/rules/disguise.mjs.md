---
file: module/rules/disguise.mjs
sha: 3f973840b1eb6915
runs: pure (layer rules)
---
# module/rules/disguise.mjs

A Disguise: a Unit that looks like another to everybody but its owner and the GM. No rule reads it.

## Does

The look was copied onto the effect when it was taken, so it stands when the original falls. Teammates are fooled too.

## Holds

- `DISGUISE` : the effect's id. `disguiseOf(unit)` : `{as, name, img, disposition}` or null. `seesTruth({isGM, isTrueOwner})`.

## Connects

None.
