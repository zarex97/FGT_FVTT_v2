---
file: module/apps/log-viewer.mjs
sha: b762d179c73afac0
runs: client (a GM's)
---
# module/apps/log-viewer.mjs

The window of the War's log: filters, an export, and a note that the GM changed something.

## Does

It filters by Round, kind, Unit and word. An override needs a reason, stands beside what it changes, and the old entry is struck through. The export is a download, though a comment says it goes to the world's folder.

## Holds

- `LogViewer` : `open()`.

## Connects

- path templates/apps/log-viewer.hbs : the page
- import module/engine/game-log.mjs, module/engine/war.mjs, module/rules/game-log.mjs : the entries
