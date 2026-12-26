# File Clauses: module/rules/linked-group.mjs

- F1 @ `legionPrice` : The reserve pays first, then the field, and never more than there are.
  - run `[legionPrice({ remaining: 12, onField: 10 }, 5), legionPrice({ remaining: 3, onField: 3 }, 9)]` = `[{ fromReserve: 2, fromField: 3, remainingAfter: 7 }, { fromReserve: 0, fromField: 3, remainingAfter: 0 }]`
- F2 @ `deployable` : No more than the reserve, nor than the room on the field.
  - run `[deployable({ remaining: 100, onField: 8, fieldCap: 10 }), deployable({ remaining: 9, onField: 8, fieldCap: 10 })]` = `[2, 1]`
- F3 @ `leashBroken` : With the partner off the board it is not broken.
  - run ``leashBroken({ id: "a", panel: { i: 0, j: 0 }, linkedGroup: { memberIds: ["b"], leash: 2 } }, { units: [{ id: "b", panel: null }] })`` = `false`
- F4 @ `deployPanels` : Outside a Great Holy Grail War, only panels within 2 of the Home Base, and only free ones.
  - run ``deployPanels({ warType: "x", bounds: { iMin: 0, jMin: 0, iMax: 9, jMax: 0 }, zones: { h: { faction: "r", panels: [{ i: 0, j: 0 }] } }, units: [{ panel: { i: 1, j: 0 } }] }, "r")`` = `[{ i: 0, j: 0 }, { i: 2, j: 0 }]`
