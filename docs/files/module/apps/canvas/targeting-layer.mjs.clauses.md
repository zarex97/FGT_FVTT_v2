# File Clauses: module/apps/canvas/targeting-layer.mjs

- F1 @ `TargetingLayer.pick` : The area is taken off the scene, however it ends.
  - before `} finally {` `placed.map(discardArea)` `this.#handCanvasBack(claim)`
- F2 @ `TargetingLayer.#confirm` : Where a choice is owed the review opens, though the setting is off.
  - has `!resolved.needsChoice && !game.settings.get("fgt", "targetingReview")`
- F3 @ `TargetingLayer.#handCanvasBack` : An aim that a newer one replaced does not hand the board back.
  - has `if (claim !== this.#claim) return`
