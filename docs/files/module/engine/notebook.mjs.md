---
file: module/engine/notebook.mjs
sha: 483addd0f346ef30
runs: client
---
# module/engine/notebook.mjs

Writes one page for each thing a player has learned.

## Does

A player's Notebook is their Faction's. A player of no Faction gets a Journal Entry only they may read. The `key` of a page is what keeps
a thing from being written twice.

## Holds

- `notebookOf(user)` : made when first needed. `notebookHolds(user, key)` : never makes one. `recordInNotebook(user, {key, title, content})` : `{page, added}`.

## Connects

- import module/engine/intel-store.mjs : the Faction's Notebook
