# File Clauses: module/rules/revival.mjs

- F1 @ `resolveRevival` : Excess damage is ignored, except by a cascading source.
  - run ``[false, true].map((cascading) => resolveRevival({ unit: { health: { max: 1000 }, revivals: [{ id: "g", priority: 1, charges: 3, cascading, formula: "10d20" }] }, overkill: 150, rolls: { "revival:g:0": 100, "revival:g:1": 100 } })).map((r) => [r.restored, r.chargesUsed])`` = `[[100, 1], [50, 2]]`
- F2 @ `availableRevivals` : The highest priority comes first, one without charges not at all, an optional one only when accepted.
  - run ``availableRevivals({ revivals: [{ id: "a", priority: 50 }, { id: "b", priority: 300, charges: 0 }, { id: "c", priority: 200, optional: true }, { id: "d", priority: 100 }] }).map((s) => s.id)`` = `["d", "a"]`
- F3 @ `attackIdentity` : An ability's Attack is its own; a Counter is told apart.
  - run `[attackIdentity({ abilityId: "x" }, "k"), attackIdentity({}, "k"), attackIdentity({}, "k", { counter: true })]` = `["ability:x", "normal:k", "counter:normal:k"]`
- F4 @ `poolRestores` : A pool that is higher already is left.
  - run `poolRestores({ agility: 2, maxAgility: 20, luck: 19, maxLuck: 20 }, { agility: 50, luck: 50 })` = `[{ stat: "agility", delta: 8, value: 10 }]`
