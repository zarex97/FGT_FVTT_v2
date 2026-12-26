# File Clauses: tools/oracle/targets.mjs

- F1 @ `TARGETS` : Each has a module, a name, a cap and its functions.
  - run `TARGETS.every((t) => t.module && t.layer && t.cap && Object.keys(t.fns).length)` = `true`
