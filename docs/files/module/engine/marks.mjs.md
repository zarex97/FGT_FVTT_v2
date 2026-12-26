---
file: module/engine/marks.mjs
sha: 3eb27fb83a525002
runs: client (the GM's); a player's client asks it
---
# module/engine/marks.mjs

Medusa's Mark Action: places a Bloodmark, and opens Bloodfort Andromeda when four make a square.

## Does

A mark is a Structure and stands on her own panel. It costs her Attack. When the field opens, marks that are no corner are removed. Four or more
with no square is told to her owners alone. Enemies see a mark only from near by, on each client for itself.

## Holds

- `marksOf(ownerId)`, `placeMark({unitId, abilityId})` : `{ok, marks, opened}` or a reason. `destroyMark(markId)`, `syncMarkVisibility()`.

## Connects

- ask @operation placeMark : from a player's client
- emit @hook fgtMarkSight : the canvas must forget its cached Units
- import module/rules/bloodmarks.mjs, module/domain/token-place.mjs : is it a square, where she stands
- import module/engine/{applier,board,budget,fields,intents,war}.mjs : the price, the writes, the field
- import module/engine/platforms.mjs : drawn beneath the Units
- late-import module/net/socket.mjs : the question
