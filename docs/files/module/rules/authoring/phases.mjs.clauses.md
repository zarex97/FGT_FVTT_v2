# File Clauses: module/rules/authoring/phases.mjs

- F1 @ `PHASE_IDS` : There are forty.
  - run `PHASE_IDS.length` = `40`
- F2 @ `PHASE_DESCRIPTORS` : A phase lands on one of these.
  - run ``PHASE_DESCRIPTORS.heal.fields.find((f) => f.key === "target").choices`` = `["reuse", "self", "linkedGroup", "master"]`
- F3 @ `ENTRY_FIELDS` : It has the same keys as the engine's list.
  - run `ENTRY_FIELDS.map((f) => f.key)` = `Object.keys((await load("module/rules/effect-flow.mjs")).ENTRY_KEYS)`
- F4 @ `phasesByUsage` : The commonest comes first.
  - run `phasesByUsage()[0].id` = `"applyEffects"`
