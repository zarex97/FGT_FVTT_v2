# File Clauses: module/rules/platforms.mjs

- F1 @ `passengersOf` : A platform on the ground carries nobody.
  - run ``[0, 2].map((level) => passengersOf({ id: "p", level }, { units: [{ id: "u", level }] }).length)`` = `[0, 1]`
- F2 @ `crossLevelLegal` : Passengers may be closed to an aimed Attack and still take half of an area.
  - run ``((p) => [false, true].map((area) => crossLevelLegal({ id: "a", level: 0 }, { id: "u", level: 1 }, { units: [p] }, { area })).map((v) => v.factor ?? v.reason))({ id: "p", kind: "platform", level: 1, crossLevel: { occupantTargeting: "forbidden", aoePassengerFactor: 0.5 } })`` = `["occupantsForbidden", 0.5]`
- F3 @ `boardingTarget` : A 12 on a d12, less for AGI and LUC; one that levitates rolls a d8.
  - run `[boardingTarget({}), boardingTarget({ parameters: { agi: "A", luc: "C" } }), boardingTarget({ attributes: ["levitating"] })]` = `[{ die: 12, target: 12 }, { die: 12, target: 9 }, { die: 8, target: 8 }]`
- F4 @ `jumpVerdict` : A Master may not Jump, and a Jump needs 2 MOV from the edge.
  - run ``((p) => [["master", 5, 0], ["servant", 1, 0], ["servant", 5, 1], ["servant", 5, 0]].map(([kind, mov, at]) => jumpVerdict({ kind, level: 1, panel: { i: at, j: at } }, p, mov).reason ?? "ok"))({ level: 1, panel: { i: 0, j: 0 }, footprint: { w: 3, h: 3 } })`` = `["wrongKind", "noMovement", "notOnEdge", "ok"]`
- F5 @ `upkeepPlan` : One who cannot pay loses the thing, and the floor is asked again after paying.
  - run ``[25, 40, 90].map((payerHealth) => upkeepPlan({ endWhenUnaffordable: true, cost: { amount: 25 }, closeWhen: { payerHealthAtMost: 20 } }, { due: true, payerHealth }))`` = `[{ close: "upkeep" }, { charge: 25, closeAfter: "forcedEnd" }, { charge: 25, closeAfter: null }]`
- F6 @ `fallFormula` : A sheet's `10x2d6` becomes a roll.
  - run `fallFormula("10x2d6")` = `"10*2d6"`
