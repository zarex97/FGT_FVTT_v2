---
file: module/engine/escape.mjs
sha: 7ad67a10bbf89b64
runs: client (the GM's)
---
# module/engine/escape.mjs

Rolls a Unit's way out of a field that holds it, such as the Labyrinth.

## Does

A success is a pass to leave, and a lasting mark that the Unit has escaped once. A failure raises the next chance and may move it to a random free
panel. A veteran, and an ally next to one, needs no die. The pass is taken back once the Unit is outside.

## Holds

- `attemptEscape({unitId, fieldId})` : the verdict and the roll. `clearSpentExitPasses(unitIds)`.

## Connects

- import module/rules/bounded-fields.mjs, module/rules/movement.mjs, module/rules/relations.mjs : the ladder, MOV left, allies
- import module/engine/board.mjs, module/engine/fields.mjs, module/engine/io.mjs : the board, the field's document, the token
- import module/engine/public-identity.mjs : the name on the card
