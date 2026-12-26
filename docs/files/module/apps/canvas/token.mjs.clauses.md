# File Clauses: module/apps/canvas/token.mjs

- F1 @ `FGTToken.isVisible` : A token the GM hid stays hidden, even where the Mist lends sight.
  - has `this.document.hidden || !(actor && seenThroughFields().has(actor.id))`
- F2 @ `shownLook` : One who may see the truth is shown it.
  - has `return seesTruth(viewer) ? null : look`
- F3 @ `FGTToken.isInteractable` : Another Level's token takes no click.
  - has `return this.document.level === canvas.level.id`
