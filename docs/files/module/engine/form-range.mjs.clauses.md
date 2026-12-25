# File Clauses: module/engine/form-range.mjs

- F1 @ `nearestTo` : It takes the one the board has settled already.
  - run `nearestTo({ id: "h", compulsions: [{ id: "nearest", targetIds: ["x"] }] }, { units: [] })` = `"x"`
- F2 @ `growFormRanges` : A Round with someone in reach at any Turn's end adds nothing.
  - has `doc.system?.formRangeSeen === round) continue`
