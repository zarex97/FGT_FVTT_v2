---
file: templates/apps/faction-config.hbs
sha: f1fd93aa9eafb34b
runs: client
---
# templates/apps/faction-config.hbs

The editor of a War's sides.

## Does

Each side has a name, a colour, a tick for each player and one for each ally. It says above which War it edits.

## Holds

Fields `factions.<id>.name`, `.color`, `.userIds.<user>`, `.allies.<id>`. Buttons `addFaction`, `deleteFaction`.

## Connects

None.
