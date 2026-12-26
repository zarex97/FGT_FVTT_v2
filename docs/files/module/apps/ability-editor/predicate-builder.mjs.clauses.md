# File Clauses: module/apps/ability-editor/predicate-builder.mjs

- F1 @ `toPredicate` : There and back is the same.
  - run ``((p) => JSON.stringify(toPredicate(builderRows(p))) === JSON.stringify(p))(["self:effect:burn", "not:self:effect:burn", { or: ["target:effect:x", { zzz: 1 }] }, { gte: ["@self.health.value", 3] }])`` = `true`
