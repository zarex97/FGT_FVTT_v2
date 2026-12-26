---
file: module/engine/turn-report.mjs
sha: a266c26afb5fcce1
runs: client (the War's GM)
---
# module/engine/turn-report.mjs

The card of what a Turn's start or end did: losses, heals, clocks, pools, effects, defeats.

## Does

It reads what was before the writes, so it can say the real change: a heal says what it gave. A handler that changed nothing has no line. Health
figures are cloaked for a Faction that may not know them, but not in the row of a state that ended.

## Holds

- `endingsBefore(intents)`, `endingLines(endings, t)`, `clocksBefore(intents, remainingOf)`, `healthBefore(intents, healthOf, poolOf)`.
- `turnEndCard(intents, nameOfUnit, t, ...)` : the words, or null. `postTurnEndReport(intents, before, health, titleKey, landed)`.
- `remainingOnActor(unitId, abilityId)`, `healthOnActor(unitId)`, `poolOnActor(unitId, key)`.

## Connects

- import module/rules/card-visibility.mjs, module/rules/registry.mjs, module/domain/resources.mjs : a line, an effect's name, a pool's
- import module/engine/board.mjs, module/engine/intel.mjs, module/engine/war.mjs : the Unit, the cloak, the War's GM
- late-import module/engine/{board,public-ability,public-identity}.mjs, module/rules/registry.mjs : public names
