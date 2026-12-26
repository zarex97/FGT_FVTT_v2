# File Clauses: module/engine/movement-hooks.mjs

- F1 @ `onPreMove` : A forced move is not judged.
  - before `operation?.fgtForced` `gateMovement(path, unit, board)`
- F2 @ `dropLeftFieldEffects` : It deletes effects and asks no client whether it is the GM's.
  - has `deleteEmbeddedDocuments("ActiveEffect"`
  - lacks `isWarGM(` `isGM`
- F3 @ `runContactEvents` : Contact is the War's GM's alone.
  - has `if (!isWarGM()) return`
