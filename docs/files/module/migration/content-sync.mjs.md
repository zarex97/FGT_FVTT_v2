---
file: module/migration/content-sync.mjs
sha: 55079a72bdf1efb1
runs: pure; used on the GM's client at each load
---
# module/migration/content-sync.mjs

Decides what a content update writes on a document of the world, and leaves what the match owns.

## Does

- **`reconcileSystem`** lays the pack's fields over the world's, but only those the pack owns. Of `cooldown`, `summonVariant`
  and `linkedGroup` it keeps the world's part. Then it applies the summoned variant's overrides again, from the pack, since
  the sheet it just wrote does not hold them.
- **`reconcileItems`** matches by `contentId` and keeps the world's ids. An Item with no `contentId`, or one granted in play, is
  left alone. One that the template lacks but some pack still has was put there by play: it is refreshed from its own
  document. Only one that no pack knows is removed.

## Holds

- `reconcileSystem(kind, worldSystem, packSystem, {type})`.
- `reconcileItems(worldItems, packItems, {knownContentIds, contentSources})` : `{update, create, remove, kept}`.
- `PROVENANCE_KEYS` : `copiedFrom`, `grantedBy`, `inheritedFrom`.

## Connects

- import module/content/authored-fields.mjs : who owns a field
