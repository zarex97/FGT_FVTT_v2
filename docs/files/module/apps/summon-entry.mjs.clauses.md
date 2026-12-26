# File Clauses: module/apps/summon-entry.mjs

- F1 @ `onDropCanvasData` : Only a Servant out of a compendium is refused.
  - before `if (entry?.type !== "servant") return undefined` `return false`
- F2 @ `attachSummonEntries` : A list that was drawn before is given its buttons too.
  - has `if (ui.actors?.rendered && ui.actors.element) onRenderDirectory(`
