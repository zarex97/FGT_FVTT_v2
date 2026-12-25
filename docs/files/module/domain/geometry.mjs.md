---
file: module/domain/geometry.mjs
sha: a14a34e3d2a93d49
runs: everywhere; pure (layer domain)
---
# module/domain/geometry.mjs

Board geometry: the three distances, shapes made of panels, reachable panels, facing and cones.

## Does

A panel is `{i, j}`: row (south grows) and column (east grows). Each rule names its distance, and the wrong one is the
usual bug:

| Question | Function |
|---|---|
| "within an N panel area", auras, ZON, next to | `chebyshev`: a diagonal costs 1 |
| moving | `manhattan` for the measure, `reachablePanels` for the truth, with obstacles |
| attack Range | `inAttackRange`: as `chebyshev`, but from Range 3 the outermost ring loses its corners |

A Unit is its whole footprint. `…FromAny` and `…Between` measure from any panel of one Unit to any of the other. For Range
they ask each pair, since the nearest panel and a panel that can reach are not the same question.

## Holds

- Distance: `chebyshev`, `chebyshevFromAny`, `chebyshevBetween`, `manhattan`, `inAttackRange`, `inAttackRangeFromAny`,
  `inAttackRangeBetween`. Nothing occupied gives Infinity or false.
- `occupiedPanels(unit)` : its `panels`, else the block of its `footprint`, else its one panel.
- Bounds: `squareBounds(n)`, `inBounds` (no bounds: all are in), `key` and `unkey` (`"i,j"`), `normalize` (no doubles, clipped).
- Shapes: `chebyshevDisc`, `attackRangePanels`, `attackRangeArea`, `rect`, `centredRect` (odd sides only, else it throws),
  `adjacentBlock` (beside the caster, never over it), `line` (stops at the edge), `panelsBetween`, `ring`.
- `CARDINALS`, `NEIGHBOURS`, `FACING_OFFSETS` : steps. `reachablePanels(origin, mov, blocked, bounds)` : a Map of key to cost.
- Facing: `coneOf(facing, self, other)`, `rotateFacing`, `facingToward`, `cardinalToward`.
- `gridShape(panels)` : the shape data of a Foundry Region, here because three layers need the same one.

## Connects

None.
