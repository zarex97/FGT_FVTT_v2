# File Clauses: module/migration/runner.mjs

- F1 @ `onReady` : One client alone runs it.
  - before `if (!game.user.isGM) return;` `if (!game.users.activeGM?.isSelf) return;` `migrateWorld()` `syncContent()`
- F2 @ `migrateWorld` : Nothing is written before the backup is.
  - before `await writeBackup(` `await walk(game.actors, "actor")` `return { ran: true, from`
- F3 @ `migrateWorld` : A War's scene is written by an update of its own, since the server refuses it inside a whole replace.
  - before `await doc.update({ scene: next.scene })` `await doc.update(next, { diff: false, recursive: false })`
- F4 @ `same` : A missing key equals a null one, and an escaped text equals the plain one.
  - test `test/unit/content-sync-replace.test.mjs` `treats a missing key and a null one as the same`
- F5 @ `syncContent` : Only Items that changed are written.
  - has `const refreshed = items.update.filter(`
