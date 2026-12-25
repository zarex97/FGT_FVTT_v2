# File Clauses: module/rules/bonds.mjs

- F1 @ `bondOf` : A binder who left the board counts as defeated, and has no distance.
  - run `bondOf({ id: "m", panel: { i: 0, j: 0 } }, { contentId: "a", bondUnitId: "s", bondMasterId: "m" }, null)` = `{ contentId: "a", unitId: "s", own: true, defeated: true, distance: null }`
- F2 @ `annotateBonds` : The snapshot of the board writes them.
  - asked `module/rules/snapshot.mjs` `import`
