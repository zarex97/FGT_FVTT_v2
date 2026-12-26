---
file: module/engine/board.mjs
sha: da72328eb0c55249
runs: client
---
# module/engine/board.mjs

The board as it stands now: every Unit on the canvas, the terrain, fields, bases and the War's rules in one plain object.

## Does

Everything the rules ask comes from here. A Unit is read as the board sees it, with auras and terrain; one not on the board is read alone and says so
(`projectedAlone`). A boundary may name the Moment that ended. A Unit's document is looked for on the canvas first, then among the world's actors.

## Holds

- `currentBoard(overrides)`, `unitOf(actor, board)`, `unitFrom(board, actor)`, `unitActor(unitId)`, `unitSnapshot(actor, token, {moment})`, `luckOf(board, actor)`.
- `currentMoment()`, `currentRound()`, `currentTick()`, `clockRunning()`, `currentRoundPhase(round)`, `currentWarRegion()`, `turnRecordOf(actor)`, `roundRecordOf(actor)`, `turnKeyOf(war)`, `gateContext()`.
- `FACTIONS_SETTING`, `factions(war)`, `setFactions(list, war)`, `faction(id, war)`, `choices()`, `factionOfUser(userId)`, `ownerUserOf(actor)`.
- `terrainAreasOf(scene)`, `boundedFieldsOf(scene)`, `legionPoolsOf(actors)`.

## Connects

- emit @hook fgtFactionsChanged : the sides were edited
- import module/rules/snapshot.mjs : makes a Unit and a board plain
- import module/rules/environment.mjs, module/rules/factions.mjs : day or night, sides
- import module/domain/moment.mjs, module/domain/token-place.mjs, module/engine/war.mjs : when, where, which War
