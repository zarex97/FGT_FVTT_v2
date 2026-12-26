# File Clauses: tools/build-packs.mjs

- F1 @ `*` : Nothing is written before both checks passed.
  - before `if (all.length > 0)` `if (failing.length > 0 || stale.length > 0)` `await rm(dest` `await compilePack(`
