# File Clauses: module/engine/vision.mjs

- F1 @ `checkSightings` : The claim comes before the write.
  - before `claimed.add(` `await actor.update({ "system.seenUnitIds"`
- F2 @ `checkSightings` : Any GM's client does it, not the War's alone.
  - has `if (!game.user?.isGM) return`
  - lacks `isWarGM`
