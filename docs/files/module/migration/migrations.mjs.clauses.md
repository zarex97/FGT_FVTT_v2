# File Clauses: module/migration/migrations.mjs

- F1 @ `SCHEMA_VERSION` : It equals the last migration's target.
  - run `[SCHEMA_VERSION, MIGRATIONS.at(-1).to]` = `[3, 3]`
- F2 @ `pendingFrom` : A world at 1 needs both, one at 3 or beyond needs none.
  - run `[1, 2, 3, 9].map((v) => pendingFrom(v).map((m) => m.to))` = `[[2, 3], [3], [], []]`
- F3 @ `applyMigration` : With no handler for the kind the source comes back as the same object.
  - run `(() => { const s = {}; return applyMigration(MIGRATIONS[0], "scene", s) === s; })()` = `true`
- F4 @ `MIGRATIONS` : Only a Master is given a Base Attack; a structure's zeros are meant.
  - test `test/unit/migrations.test.mjs` `leaves a Structure's deliberate {0, 0} baseAttack alone`
- F5 @ `MIGRATIONS` : Each is safe to run twice.
  - test `test/unit/migrations.test.mjs` `is idempotent for every shipped migration`
