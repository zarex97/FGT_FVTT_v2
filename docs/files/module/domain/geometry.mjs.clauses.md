# File Clauses: module/domain/geometry.mjs

- F1 @ `inAttackRange` : From Range 3 the corners of the outermost ring are out of Range; below it none is.
  - run `[inAttackRange({ i: 0, j: 0 }, { i: 2, j: 2 }, 2), inAttackRange({ i: 0, j: 0 }, { i: 3, j: 2 }, 3), inAttackRange({ i: 0, j: 0 }, { i: 3, j: 1 }, 3)]` = `[true, false, true]`
- F2 @ `attackRangeArea` : The closed form equals the counted shape.
  - run `[1, 2, 3, 4, 5].map((r) => [attackRangeArea(r), attackRangePanels({ i: 9, j: 9 }, r).length])` = `[[9, 9], [25, 25], [37, 37], [61, 61], [93, 93]]`
- F3 @ `coneOf` : Of the eight panels around a Unit three are front, two are sides and three are back.
  - run `NEIGHBOURS.map((d) => coneOf("n", { i: 5, j: 5 }, { i: 5 + d.i, j: 5 + d.j }))` = `["front", "right", "back", "left", "front", "front", "back", "back"]`
- F4 @ `reachablePanels` : It goes around what blocks, takes no diagonal step, and leaves the start out.
  - run `[...reachablePanels({ i: 0, j: 0 }, 1, () => false, squareBounds(3)).keys()]` = `["0,1", "1,0"]`
- F5 @ `centredRect` : An even side is refused, since the rules do not say which corner it leans to.
  - run `centredRect({ i: 1, j: 1 }, 2, 3)` throws `requires odd dimensions`
- F6 @ `panelsBetween` : Off a row, column or exact diagonal nothing is between.
  - run `[panelsBetween({ i: 0, j: 0 }, { i: 0, j: 3 }).length, panelsBetween({ i: 0, j: 0 }, { i: 1, j: 3 }).length]` = `[2, 0]`
- F7 @ `occupiedPanels` : A footprint counts even when the token was not resized to it.
  - run `occupiedPanels({ panel: { i: 1, j: 1 }, footprint: { w: 2, h: 2 } }).map(key)` = `["1,1", "1,2", "2,1", "2,2"]`
- F8 @ `cardinalToward` : A perfect diagonal goes along the rows.
  - run `cardinalToward({ i: 0, j: 0 }, { i: 2, j: 2 })` = `{ i: 1, j: 0 }`
