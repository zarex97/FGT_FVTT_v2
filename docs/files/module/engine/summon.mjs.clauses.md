# File Clauses: module/engine/summon.mjs

- F1 @ `mergeGrants` : Grants to one Parameter add up.
  - run `mergeGrants([{ kind: "grant", source: "master", steps: { end: 1 } }, { kind: "grant", source: "region", steps: { end: 1, agi: 1 } }])` = `{ end: 2, agi: 1 }`
- F2 @ `rulesetOfPack` : Only one pack is of the Normal ruleset.
  - run `["fgt.servants-normal", "fgt.servants", ""].map(rulesetOfPack)` = `["normal", "advanced", "advanced"]`
- F3 @ `commitSummon` : The wrong ruleset is refused before anything is made.
  - before `if (actual !== wanted)` `await Actor.createDocuments(`
