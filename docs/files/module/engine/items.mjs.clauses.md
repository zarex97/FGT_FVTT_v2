# File Clauses: module/engine/items.mjs

- F1 @ `toIntents` : An effect's span becomes the Turn it ends.
  - run ``toIntents([{ kind: "applyEffect", unitId: "u", effect: { id: "burn", duration: "1◈" } }], { tick: 4, turnsPerRound: 3 })[0].effect.expiry`` = `7`
- F2 @ `giveItem` : The reach is to the Unit it was given to, not the Master it goes on to.
  - has `canTransferItem(spec, from, named,`
