# File Clauses: test/helpers/effect-defs.mjs

- F1 @ `effectDef` : None of that name is null.
  - run `[effectDef("burn").id, effectDef("noSuch")]` = `["burn", null]`
