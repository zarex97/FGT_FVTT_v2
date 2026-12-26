# File Clauses: module/engine/invalidation-hooks.mjs

- F1 @ `attachInvalidation` : A move counts once its animation is over.
  - test `test/unit/token-move-invalidation.test.mjs` `fires only after the movement animation resolves`
- F2 @ `attachDesyncDetector` : A difference is a warning and a redraw, no repair.
  - has `console.warn(` `canvas.fgtOverlays?.refresh()`
