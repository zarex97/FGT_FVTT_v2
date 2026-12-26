# File Clauses: module/engine/copy.mjs

- F1 @ `copyGrantSpec` : A grant that says no number gives none.
  - run `[copyGrantSpec({ id: "g", system: { rank: "A+", copyGrant: { slots: 2 } } }), copyGrantSpec({ id: "g", system: {} })].map((s) => s.slots)` = `[2, 0]`
- F2 @ `grantCopies` : More picks than slots are refused, and old copies go before new ones come.
  - before `reason: "tooManyPicks"` `copier.deleteEmbeddedDocuments("Item", stale)`
  - before `copier.deleteEmbeddedDocuments("Item", stale)` `copier.createEmbeddedDocuments("Item", data)`
