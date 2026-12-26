---
file: module/migration/backup.mjs
sha: ed01a4603e049c31
runs: browser, the GM's client
---
# module/migration/backup.mjs

Writes every document of the world to a file in the world's own folder, before a migration.

## Does

It collects source data, not prepared data, since derived numbers would come back as if somebody had written them. The file
goes to `worlds/<world>/fgt-backups/<time>-<label>.json` through Foundry's file picker. A failure is thrown, and the
migration then does not run.

## Holds

- `collectWorldDocuments()` : Actors, Items, Scenes, Combats, with the versions. `writeBackup(payload, label)` : `{path, bytes}`.

## Connects

- write @data <dataPath>/Data/worlds/<world>/fgt-backups/*.json by `.upload("data", dir, file, {}, { notify: false })` : the backup
