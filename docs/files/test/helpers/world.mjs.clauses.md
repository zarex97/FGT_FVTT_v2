# File Clauses: test/helpers/world.mjs

- F1 @ `loudUpdate` : A write that was not kept throws.
  - before `doc.updateSource(` `firstMismatch(` `throw silentDrop(`
- F2 @ `withWorld` : The globals are put back, whatever happened.
  - before `} finally {` `globalThis[k] = saved[k]`
- F3 @ `KNOWN_DROPS` : None is let through.
  - has `Object.freeze([])`
