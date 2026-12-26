---
file: module/migration/migrations.mjs
sha: bb72d2f399fae291
runs: pure
---
# module/migration/migrations.mjs

The changes to the shape of stored data, each to a schema version, and which of them a world still needs.

## Does

A migration takes a document's source and gives back a new one. It must be safe to run twice, since a run that failed
half-way is run again. A world ahead of the code gets none.

| To | Does |
|---|---|
| 2 | gives a Master stranded at Base Attack 0 and 0 the pack's 50 and 100 |
| 3 | copies the world's War Rules and Factions onto every War and binds each to its board's scene |

## Holds

- `SCHEMA_VERSION` : 3. `MIGRATIONS` : `{to, description, actor?, item?, scene?, combat?}`.
- `pendingFrom(version)`, `applyMigration(entry, kind, source, ctx)` : the same object when there is nothing to do.

## Connects

- import module/domain/war-rules.mjs : the rules' keys and types
