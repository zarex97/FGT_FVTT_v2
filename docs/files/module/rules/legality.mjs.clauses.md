# File Clauses: module/rules/legality.mjs

- F1 @ `presentVerdict` : What nothing can lift is read first.
  - run `presentVerdict([{ reason: "grailAtRisk" }, { reason: "notInZon" }, { reason: "outOfRange" }]).map((p) => p.kind)` = `["hard", "overridable", "confirm"]`
- F2 @ `presentRefusal` : A reason nobody worded is shown as it is.
  - run `presentRefusal("Range is 5.").params` = `{ reason: "Range is 5" }`
- F3 @ `isBlocked` : An overridable one is free only with its command at hand.
  - run `(() => { const p = presentVerdict([{ reason: "notInZon" }]); return [isBlocked(p), isBlocked(p, ["forceNoblePhantasm"])]; })()` = `[true, false]`
