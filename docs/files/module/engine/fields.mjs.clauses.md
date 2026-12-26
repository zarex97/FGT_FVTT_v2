# File Clauses: module/engine/fields.mjs

- F1 @ `regionSizedShape` : The War's Region may change the size.
  - run `["greece", "japan"].map((r) => regionSizedShape({ shape: { kind: "square", size: 9 }, regionSizeOverride: { greece: 13 } }, r).size)` = `[13, 9]`
- F2 @ `staleRuleAxes` : A field that agrees with its ability is left alone.
  - run `[staleRuleAxes({ interior: [] }, {}), staleRuleAxes({ interior: [] }, { interior: [1] })]` = `[null, { "system.interior": [1] }]`
- F3 @ `endField` : What it granted goes before its Region does.
  - before `e.system?.sourceFieldId === fieldId` `await region.delete()`
- F4 @ `deactivateField` : Unlike `endField`, it starts the ability's clock.
  - before `await setCooldownOnDeactivation(field)` `return endField(`
