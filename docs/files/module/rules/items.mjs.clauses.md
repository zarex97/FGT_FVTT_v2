# File Clauses: module/rules/items.mjs

- F1 @ `REQUIREMENT_KINDS` : It is the list the editor offers.
  - run `[...REQUIREMENT_KINDS].sort()` = `[...(await load("module/rules/authoring/requirements.mjs")).REQUIREMENT_IDS].sort()`
- F2 @ `meetsRequirement` : An unknown word refuses, and so does a predicate with nothing to test it.
  - run `[{ kind: "noSuch" }, { kind: "predicate", predicate: [] }].map((r) => meetsRequirement(r, {}))` = `[false, false]`
- F3 @ `canTransferItem` : Passing is refused unless the Item allows it.
  - run ``[{}, { transferable: true }].map((x) => canTransferItem({ quantity: 1, ...x }, { panel: { i: 0, j: 0 } }, { panel: { i: 0, j: 1 } }).ok)`` = `[false, true]`
- F4 @ `restoredSince` : What was never used is not held back.
  - run ``[null, 5, 9].map((lastUsedTick) => restoredSince({ healthWatermarks: {} }, { lastUsedTick }, 0.5))`` = `[true, false, false]`
- F5 @ `acquisitionTarget` : One that hands on to its Master does so only within 2 panels.
  - run ``[2, 3].map((j) => acquisitionTarget({ id: "s", masterId: "m", itemHandling: "redirectToMaster", cannotHoldItems: true, panel: { i: 0, j: 0 } }, { units: [{ id: "m", panel: { i: 0, j } }] }).ok)`` = `[true, false]`
