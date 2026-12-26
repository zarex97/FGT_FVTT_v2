# File Clauses: module/domain/resources.mjs

- F1 @ `afterChange` : A gain stops at the ceiling and a loss at zero.
  - run `[afterChange({ resources: { prs: { value: 1, max: 2 } } }, "prs", 2), afterChange({ resources: { prs: { value: 1, max: 2 } } }, "prs", -5)]` = `[2, 0]`
- F2 @ `resourcePathFor` : Only a pool the Unit has is written under `resources`.
  - run `[resourcePathFor("aria", { resources: { aria: {} } }), resourcePathFor("luck", { resources: {} }), resourcePathFor("resources.prs.value")]` = `["resources.aria.value", "luck.value", "resources.prs.value"]`
- F3 @ `resourceLabel` : A short all-small name is read as an acronym.
  - run `["prs", "fragarachTokens", "resources.aria"].map(resourceLabel)` = `["PRS", "Fragarach Tokens", "Aria"]`
