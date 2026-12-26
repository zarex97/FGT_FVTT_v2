---
file: module/apps/copy-dialog.mjs
sha: 701a1c123295aca2
runs: client (the GM's)
---
# module/apps/copy-dialog.mjs

The window where the GM chooses which Skills a copier may pick from.

## Does

One window for each copier. The GM ticks some, and then the player is asked; no answer leaves it open. The band of Ranks is a switch, since the sheet only prefers it.

## Holds

- `CopyDialog` : `open({copierId, grantedBy})`, `idFor(copierId)`.

## Connects

- path templates/apps/copy-dialog.hbs : the page
- import module/engine/copy.mjs, module/engine/board.mjs : the list, the asking, the grant
