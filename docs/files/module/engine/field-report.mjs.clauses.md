# File Clauses: module/engine/field-report.mjs

- F1 @ `fieldReportCards` : One card a field.
  - run `fieldReportCards([{ fieldId: "a", unitId: "u", defeat: true }, { fieldId: "b", unitId: "u" }, { fieldId: "a", unitId: "v" }], String, (k) => k).map((c) => c.fieldId)` = `["a", "b"]`
- F2 @ `fieldClosedCard` : A reason nobody wrote words for reads as ended.
  - run `/FGT\.Field\.Closed\.\w+/.exec(fieldClosedCard("X", "noSuch", (k) => k))[0]` = `"FGT.Field.Closed.ended"`
