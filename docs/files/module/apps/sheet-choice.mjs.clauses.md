# File Clauses: module/apps/sheet-choice.mjs

- F1 @ `sheetFor` : A player always reads, and so does a GM with an Essence.
  - run `[sheetFor("ability", { isGM: true }), sheetFor("ability", { isGM: false }), sheetFor("masterEssence", { isGM: true })]` = `["editor", "read", "read"]`
