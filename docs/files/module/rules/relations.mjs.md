---
file: module/rules/relations.mjs
sha: 5d119a1e1e712caa
runs: pure (layer rules)
---
# module/rules/relations.mjs

How one Unit stands to another, self, ally, enemy or neutral, and who guards a Master.

## Does

A charmed Unit is on its charmer's side, for every rule. A Civilian and a Unit of no Faction are neutral. A Master is guarded by its
own Servants, by contract, that are alive, no ghost and on its side; a Servant with a proxy is replaced by the summons of its
field.

## Holds

- `sideOf(unit)`, `relationOf(source, unit, board)`, `isFriendly(relation)` : ally or self. `guardsOf(master, board)`.

## Connects

- import module/rules/untouchable.mjs : a ghost guards nobody
