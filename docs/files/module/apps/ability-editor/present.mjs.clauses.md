# File Clauses: module/apps/ability-editor/present.mjs

- F1 @ `elementRows` : An element nobody knows is kept.
  - run `elementRows({ rules: [{ key: "NoSuch", a: 1 }] }, "rules").map((r) => [r.unknown, JSON.parse(r.raw).a])` = `[[true, 1]]`
- F2 @ `sectionState` : Some fields filled is partial.
  - run `[{}, { a: 1 }, { a: 1, b: 2 }].map((d) => sectionState({ fields: [{ key: "a" }, { key: "b" }] }, d))` = `["empty", "partial", "done"]`
