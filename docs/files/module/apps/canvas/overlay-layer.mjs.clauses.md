# File Clauses: module/apps/canvas/overlay-layer.mjs

- F1 @ `OverlayLayer._draw` : A click goes through it.
  - has `this.eventMode = "none"`
- F2 @ `OverlayLayer.refresh` : Turned off, it only cleans.
  - before `this.#graphics.clear()` `"showOverlays")) return` `this.#drawPlatforms(board)`
