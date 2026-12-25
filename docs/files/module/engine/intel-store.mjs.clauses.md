# File Clauses: module/engine/intel-store.mjs

- F1 @ `stateOf` : A state that cannot be read is an empty one.
  - run `stateOf({ getFlag: () => "{" }).dossiers` = `{}`
- F2 @ `changeNotebook` : Two writes do not cross.
  - before `const run = queue.then(` `queue = run.catch(`
