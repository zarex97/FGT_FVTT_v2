---
file: templates/apps/actor-purge.hbs
sha: 7f6206d595650065
runs: client
---
# templates/apps/actor-purge.hbs

The page to delete actors or their tokens.

## Does

It says how many are ticked and how many of them the filter hides. Tokens whose actor is gone have a button of their own. A row shows its side by id and not by name.

## Holds

Fields `search`, `sceneId`, `type`, `factionId`, `select.<id>`, `mode`. Buttons `selectAll`, `selectNone`, `clearFilters`, `sweepOrphans`, `purge`.

## Connects

None.
