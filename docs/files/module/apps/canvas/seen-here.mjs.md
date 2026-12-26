---
file: module/apps/canvas/seen-here.mjs
sha: d3bd2690d6e8433f
runs: client
---
# module/apps/canvas/seen-here.mjs

Says whether this screen shows a Unit, so that aiming does not give away one that is hidden.

## Does

A choice that is refused is shown only if its Unit can be seen. Choices are put with other sides' Units first, and the nearest first.

## Holds

- `seenHere(unitId, tokens)`, `optionsShown(options, tokens)`, `nearestFirst(options, caster, units)`.

## Connects

- import module/domain/geometry.mjs : how far
