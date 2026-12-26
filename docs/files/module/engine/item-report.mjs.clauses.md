# File Clauses: module/engine/item-report.mjs

- F1 @ `itemLine` : Another entry is no card.
  - run `[itemLine({ event: "x" }, String, String), itemLine({ event: "itemRefused", reason: "barred" }, String, (k) => k)]` = `[null, '<div class="fgt-card fgt-card--item"><p>FGT.Item.Refused.barred</p></div>']`
