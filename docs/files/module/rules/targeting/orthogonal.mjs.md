---
file: module/rules/targeting/orthogonal.mjs
sha: 9740bf7fb8a1e6c7
runs: pure (layer rules)
---
# module/rules/targeting/orthogonal.mjs

The panels in front of a Unit, behind it, and to its left and right, by its facing.

## Does

For Raikou's four copies, which differ, so which one is in front matters. A panel that is taken moves that copy further out on
the same line, never to a side. Off the board, or past six panels, there is none.

## Holds

- `orthogonalPanels(origin, facing, order, {bounds, occupied, maxDistance})` : a panel or null for each direction.
- `ROTATION` : degrees clockwise from the facing. `SHEET_ORDER` : front, back, left, right.

## Connects

- import module/domain/geometry.mjs : facings and bounds
