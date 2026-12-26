---
file: module/rules/war-setup.mjs
sha: 82f72e33c03ab73a
runs: pure (layer rules)
---
# module/rules/war-setup.mjs

The slots of a War: which Class each takes, which Servants may fill it, and what is wrong with a roster.

## Does

A slot is a container of one Faction and one Class. `extra` takes any Servant with none of the seven Classes. A companion, seated in
its partner's slot, and a test Servant are offered to no slot. A slot filled by hand meets the same rule. A Beast is
barred from a Grand Order War. `validateRoster` lists every fault, not the first.

## Holds

- `CORE_CLASSES`, `EXTRA`, `GRAND_ORDER_BARRED_CLASSES`, `barredInGrandOrder(entry)`.
- `catalogueEntryOf(entry)` : one row, from a compendium index entry. `blank(factionId, classContainer, index)`, `defaultContainers(factions, perFaction)`.
- `candidatesFor(container, catalogue, opts)`, `drawPlan(containers, catalogue, opts)`, `seatedContainer(slot, own)`.
- `validateRoster(containers, factions, catalogue, opts)` : `[{containerId, code, message}]`. `grantsOf(container)` : a High Rank Master's `+`.

## Connects

- import module/domain/enums.mjs : the seven Classes
- import module/rules/master-essence.mjs : what is wrong with the Essences
