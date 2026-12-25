---
file: module/engine/end-turn.mjs
sha: 19513fa30390c248
runs: client (the GM's ends the Turn)
---
# module/engine/end-turn.mjs

A Turn ends when every player of its side who is connected has said so.

## Does

Each word is kept on the Combat with the Turn it was meant for. Words are taken one at a time, so two last ones end one Turn. A player gone
for 10 seconds is no longer waited for. A Turn still opening, or with something owed, does not end.

## Holds

- `endTurnVoices(combat)` : `{confirmed, awaited}`. `mayEndTurn(combat, user)`, `confirmEndTurn(combat, userId)` : `{ended, unmet}`.
- `unmetFor(unmet, board)` : what this user may read of what is owed. `attachEndTurn()`.

## Connects

- hear @hook userConnected : somebody left
- import module/engine/budget.mjs, module/engine/war.mjs : is anything owed, and is the Turn open
- import module/engine/board.mjs, module/engine/public-identity.mjs : whose Turn, and names
