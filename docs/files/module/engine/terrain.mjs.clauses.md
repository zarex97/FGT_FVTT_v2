# File Clauses: module/engine/terrain.mjs

- F1 @ `paintTerrain` : The old area goes first, and no effect is dropped for it.
  - before `await clearTerrain(tag, { sweep: false })` `createEmbeddedDocuments("Region"`
- F2 @ `terrainDataOf` : An area with no end has none written.
  - run `terrainDataOf({ types: ["fire"], tag: "t" }, null).expiry` = `null`
