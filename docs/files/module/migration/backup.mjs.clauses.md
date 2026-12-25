# File Clauses: module/migration/backup.mjs

- F1 @ `writeBackup` : A folder that is there already is no failure.
  - has `/EEXIST|already exists/i`
- F2 @ `writeBackup` : An upload with no path is a failure.
  - has `if (!result?.path) throw new Error(`
- F3 @ `collectWorldDocuments` : It keeps source data.
  - count 4 `.toObject()`
