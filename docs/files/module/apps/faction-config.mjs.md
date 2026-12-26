---
file: module/apps/faction-config.mjs
sha: 3c3ea549f9c836f0
runs: client (a GM's)
---
# module/apps/faction-config.mjs

The window where a GM edits the sides of a War: names, colours, players and alliances.

## Does

It edits the War on screen, or the world's default when there is none, and says which. Each change writes the whole list. Deleting a side asks first and says how many Units lose it.

## Holds

- `FactionConfig`, `registerFactionMenu()`.

## Connects

- path templates/apps/faction-config.hbs : the page
- import module/engine/board.mjs, module/engine/war.mjs, module/rules/factions.mjs : the list, the War, colours
