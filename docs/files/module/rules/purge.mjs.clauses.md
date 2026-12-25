# File Clauses: module/rules/purge.mjs

- F1 @ `purgePlan` : Without a scene, `tokens` refuses.
  - run `purgePlan([{ id: "a", placements: [] }], { mode: "tokens", selectedIds: ["a"] }).refusal` = `"noScene"`
- F2 @ `purgePlan` : `actors` takes the tokens of every scene, whatever `sceneId` says.
  - run ``purgePlan([{ id: "a", placements: [{ sceneId: "1", tokenIds: ["t"] }, { sceneId: "2", tokenIds: ["u"] }] }], { selectedIds: ["a"], sceneId: "1" }).counts`` = `{ actors: 1, tokens: 2, scenes: 2 }`
- F3 @ `danglingReferences` : A survivor's id is cleared; one that is going gets no write.
  - run ``danglingReferences([{ id: "a", system: { masterId: "m" } }, { id: "b", system: { masterId: "m" } }], ["m", "b"])`` = `[{ actorId: "a", changes: { "system.masterId": null } }]`
