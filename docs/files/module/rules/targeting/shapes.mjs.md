---
file: module/rules/targeting/shapes.mjs
sha: 08f7bd35c2be71e1
runs: pure (layer rules); used by the tools
---
# module/rules/targeting/shapes.mjs

The panels of a targeting shape, from its anchor.

## Does

It knows the board's edges and no Unit. An unknown shape throws. A block next to its caster never holds the caster; from a caster on
several panels it lies against her whole side, and `shift` picks among equal places. A radius is measured from every panel of the anchor.
`banded` gives a band number for each panel too.

## Holds

- `DELTA` : eight directions. `expand(shape, anchor, {bounds, caster})` : `{panels, bands}`.
- `orthogonalAdjacentRect(c, w, h, d, bounds)`, `footprintAdjacentRect(footprint, w, h, d, shift, bounds)`, `edgeOffsets(edge, across)`.

## Connects

- import module/domain/geometry.mjs : discs, rings, lines
