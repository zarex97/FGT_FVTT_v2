# File Clauses: module/rules/damage/instances.mjs

- F1 @ `expandInstances` : An instance overrides the block's own fields.
  - run `expandInstances({ component: "str", multiplier: 1, instances: [{}, { component: "mag" }] })` = `[{ component: "str", multiplier: 1 }, { component: "mag", multiplier: 1 }]`
- F2 @ `expandInstances` : Both spellings at once are refused.
  - run `expandInstances({ repeat: 2, instances: [{}] })` throws `not both`
- F3 @ `damageBaseOf` : `sources` at the top is read, before `component`.
  - run `damageBaseOf({ component: "mag", sources: [{ unit: "self", component: "str", factor: 1 }] }).sources[0].component` = `"str"`
- F4 @ `breakMultipliers` : +50% is a factor of 1.5, only against a Block.
  - run `breakMultipliers({ break: { bonus: 50 } }).map((m) => [m.factor, m.predicate])` = `[[1.5, ["target:reaction:block"]]]`
  - run `breakMultipliers({ break: { bonus: 50, chance: 30 } })` throws `not built`
