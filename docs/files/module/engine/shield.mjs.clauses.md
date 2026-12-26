# File Clauses: module/engine/shield.mjs

- F1 @ `landBarrier` : The total becomes what went through, and the flag says what was held.
  - run ``((r) => [r.total, r.flags.shieldAbsorbed, r.flags.barrierBroken])(landBarrier({ total: 100, flags: { shieldAbsorbed: 5 } }, { absorbed: 80, through: 20, source: "B", broken: true }))`` = `[20, 85, true]`
- F2 @ `absorb` : A defender behind none takes it all.
  - run `absorb({ effectInstances: [] }, 50)` = `{ through: 50, absorbed: 0, intents: [], source: null, broken: false }`
