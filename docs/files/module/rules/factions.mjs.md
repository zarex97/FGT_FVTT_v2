---
file: module/rules/factions.mjs
sha: 865b4fe1b2bd4dc8
runs: pure (layer rules)
---
# module/rules/factions.mjs

The Factions of a War, made clean on every read, and who is allied with whom.

## Does

A Faction is an id that never changes and a name that may. Rows with no id or a second time the same are dropped; an alliance written
on one side holds on both; an ally that is gone is dropped. A Faction may have several players; an old single `userId` is read as
a list of one.

## Holds

- `normalizeFactions(raw)` : `{id, name, color, userIds, allies}`. `alliancesOf(factions)` : each with itself first.
- `factionChoices(factions)`, `createFaction(name, existing)`, `factionForUser(factions, userId)`, `FACTION_COLORS`.

## Connects

None.
