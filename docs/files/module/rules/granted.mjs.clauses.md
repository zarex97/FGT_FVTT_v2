# File Clauses: module/rules/granted.mjs

- F1 @ `hasGranted` : It reads what the projection collected.
  - run `[hasGranted({ grantedAbilities: ["doubleMove"] }, GRANTS.doubleMove), hasGranted(null, GRANTS.doubleMove)]` = `[true, false]`
- F2 @ `grantedAbility` : A copy names its source and holds no phases.
  - run `Object.hasOwn(grantedAbility({ name: "a", copiedFrom: "x", phases: [{}] }), "phases")` = `false`
