# File Clauses: module/engine/scene-levels.mjs

- F1 @ `nextBand` : It starts where the highest ends.
  - run `nextBand([{ elevation: { top: 20 } }, { elevation: { top: 5 } }])` = `{ bottom: 20, top: 30 }`
- F2 @ `teardown` : The riders are down before the level goes.
  - before `await scatterToGround(` `await destroyLevel(`
- F3 @ `destroyLevel` : With somebody on it, it refuses.
  - before `reason: "passengersAboard"` `deleteEmbeddedDocuments("Level"`
