---
file: module/rules/home-base.mjs
sha: bebb761f98172b34
runs: pure (layer rules)
---
# module/rules/home-base.mjs

The panels of each Faction's Home Base when a War is set up.

## Does

A Great Holy Grail War: the top three rows for the first Faction, the bottom three for the second, and anything but two sides is
an error. A Holy Grail War: the band along the edge, divided evenly in one walk around; a house rule, since the rulebook says
nothing. A custom War: none, the GM draws them.

## Holds

- `homeBaseRects(warType, factions, {rows, columns, depth})` : `[{factionId, offsets}]`.

## Connects

None.
