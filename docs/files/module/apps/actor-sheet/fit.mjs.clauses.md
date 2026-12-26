# File Clauses: module/apps/actor-sheet/fit.mjs

- F1 @ `fittedPosition` : It grows by what is missing, and no more than the screen.
  - run `[0, 50, 9999].map((height) => fittedPosition({ position: { width: 400, height: 400, top: 20, left: 20 }, overflow: { width: 0, height }, viewport: { width: 1000, height: 800 } })?.height ?? null)` = `[null, 450, 768]`
