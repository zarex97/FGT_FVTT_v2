# File Clauses: module/rules/effect-instance.mjs

- F1 @ `landedPolarity` : The apply entry wins over the relation, and a self use counts as an ally's.
  - run ``((d) => [landedPolarity(d, { relation: "enemy" }), landedPolarity(d, { relation: "self" }), landedPolarity(d, { relation: "enemy", entryPolarity: "status" })])({ polarity: "status", polarityByRelation: { ally: "buff", enemy: "debuff" } })`` = `["debuff", "buff", "status"]`
- F2 @ `magnitudeOf` : Turn steps move by the Round, and the last one holds.
  - run `[0, 2, 3, 30].map((tick) => magnitudeOf({ magnitude: 100, appliedTick: 0 }, { decay: { on: "turn", steps: [100, 75, 50] } }, { tick }))` = `[100, 100, 75, 50]`
- F3 @ `advance` : An Effect with no expiry is never extended.
  - run `[advance({ expiry: 5 }, null, { paused: true }), advance({ expiry: null }, null, { paused: true })]` = `[{ extend: 1 }, {}]`
- F4 @ `admit` : The same Effect on the same target is left to its stacking rule.
  - run ``((d) => admit(d, { target: { id: "a" }, defOf: () => d, board: { units: [{ id: "a", effectInstances: [{ id: "1", defId: "s" }] }, { id: "b", effectInstances: [{ id: "2", defId: "s" }] }] } }).map((x) => x.instanceId))({ id: "s", boardUnique: "g" })`` = `["2"]`
