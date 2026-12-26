---
file: module/apps/summon-entry.mjs
sha: 342b8628c8874524
runs: client (a GM's)
---
# module/apps/summon-entry.mjs

Puts the GM's buttons on the list of Actors: Summon, the log, the War's setup, Clean up.

## Does

It also adds Summon to a Servant in a compendium. A Servant dropped on the board from there is refused, and the summon window opens instead, since its dice have not been rolled.

## Holds

- `attachSummonEntries()`.

## Connects

- hear @hook renderActorDirectory, @hook getCompendiumEntryContext, @hook dropCanvasData : the list, the menu, a drop
- import module/apps/summon-dialog.mjs : the window
- late-import module/apps/{actor-purge,log-viewer,setup-wizard}.mjs : the others
