# File Clauses: module/rules/authoring/elements.mjs

- F1 @ `ELEMENT_IDS` : The engine runs these and no others.
  - test `test/unit/authoring-elements.test.mjs` `describes every key the engine executes`
  - test `test/unit/authoring-elements.test.mjs` `describes nothing the engine cannot execute`
- F2 @ `elementsForBucket` : Every list takes every element.
  - run `["rules", "passiveRules", "activeRules"].every((b) => elementsForBucket(b).length === ELEMENT_IDS.length)` = `true`
- F3 @ `ELEMENT_DESCRIPTORS` : For a check's `direction` it offers words the engine does not know, which wants `outgoing`, `incoming` or `imposed`.
  - run ``["CheckModifier", "TableOverride"].map((id) => ELEMENT_DESCRIPTORS[id].fields.find((f) => f.key === "direction").choices)`` = `[["easier", "harder"], ["best", "worst"]]`
