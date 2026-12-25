---
file: module/migration/runner.mjs
sha: 72a96f13311941b2
runs: browser, the active GM's client, at `ready`
---
# module/migration/runner.mjs

Brings a world up to date at each load: backup, migrations, then the content sync.

## Does

1. **Migrate** (`migrateWorld`). A world with no version recorded counts as current and is stamped. With something pending it
   writes a backup first, and a failed backup stops all. Then every Actor, Item, Scene and Combat goes through the pending
   migrations in order, and the new version is recorded.
2. **Sync** (`syncContent`). Every Actor with a `contentId` is compared with its pack document and written only where they
   truly differ. One whose template is gone is reported and left.
3. A failure is shown and stays on the screen.

Whole documents are replaced, not merged, so a key the pack removed goes away.

## Holds

- `onReady()`, `migrateWorld()`, `syncContent({dryRun})` : `{changed, skipped}`.
- `loadKnownItemIds()` : of every module's packs, not ours alone. `loadItemSources()` : ours first.
- `same(a, b)` : equal but for key order, HTML escapes, and a key missing where the other has null.

## Connects

- import module/migration/migrations.mjs : what is pending
- import module/migration/backup.mjs : before any of it
- import module/migration/content-sync.mjs : what a sync writes
- import module/engine/war.mjs : the world's War Rules, for migration 3
