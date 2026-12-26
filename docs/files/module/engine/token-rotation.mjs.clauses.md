# File Clauses: module/engine/token-rotation.mjs

- F1 @ `TokenRotation` : It changes the token before it is stored, so no second write is made.
  - has `document.updateSource({ lockRotation: true })`
