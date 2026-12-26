---
file: module/engine/master-essence.mjs
sha: 976947ac08b3e791
runs: client (the War's GM)
---
# module/engine/master-essence.mjs

Gives a Servant a copy of its Master's Essence, and takes it when the Contract ends or the Master falls.

## Does

The copy has the passive rules and not the one use, which stays the Master's. One sync at a time for a Servant. Values above a lowered maximum are
cut and written. The owners are told in a whisper. It also lists the Essences for the War's setup.

## Holds

- `ownEssences(actor)`, `wantedEssences(servant)`, `syncEssences(servant, {fill})` : `{added, removed}`. `MasterEssences` : `attach()`.
- `essenceCatalogue()`, `essenceDraftOptions(draft, catalogue)`, `draftsEssences(draft)`, `essenceDocument(contentId)`.

## Connects

- hear @hook updateActor : a Contract changes, a Master falls
- hear @hook createItem, @hook deleteItem : an Essence came or went
- import module/rules/master-essence.mjs, module/engine/board.mjs, module/engine/war.mjs : limits, the Master, the War's GM and mode
- late-import module/engine/public-identity.mjs, module/engine/board.mjs : names
