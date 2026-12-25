# File Clauses: module/rules/aura-grants.mjs

- F1 @ `auraGrantPlan` : A Unit that left the aura loses what it was given.
  - run `auraGrantPlan({ units: [{ id: "u", panel: { i: 0, j: 0 }, effectInstances: [{ id: "i", defId: "e", params: { auraGrant: "gone" } }] }] })` = `{ add: [], remove: [{ unitId: "u", instanceId: "i", effectId: "e" }] }`
- F2 @ `auraGrantPlan` : A defeated source, or one off the board, gives nothing.
  - has `if (source.defeated || !source.panel) continue;`
- F3 @ `*` : The engine writes the plan.
  - asked `module/engine/aura-grants.mjs` `import`
