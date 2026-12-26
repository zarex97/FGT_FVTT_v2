# File Clauses: module/engine/seal-ends.mjs

- F1 @ `attachSealEnds` : Every GM's client that is connected runs it, not the War's alone.
  - has `!game.user?.isGM) return`
  - lacks `isWarGM`
- F2 @ `sealVerdicts` : A Skill its sheet calls unsealable holds.
  - before `if (sys.unsealable)` `else ends.push(item)`
