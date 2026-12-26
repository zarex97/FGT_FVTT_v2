---
file: module/apps/hud/turn-panel.mjs
sha: 700c7f0e49e57d06
runs: client
---
# module/apps/hud/turn-panel.mjs

The right side of the action bar: whose Turn it is, what each Unit has left, what stops the Turn from ending, Delay.

## Does

It is about the side whose Turn it is, not the Unit selected. What a compulsion still asks for is shown before End Turn is pressed. Who has said the Turn may end is shown to all.

## Holds

- `turnContext()` : what the bar's template draws. `turnLineOf(combat)` : `{text, mine}`.
- `TURN_ACTIONS` : `endTurn`, `panTo`, `delay`, `warRules`. `turnOrderRows(combat)`.

## Connects

- ask @operation delayTurn : on the GM's client
- import module/engine/{board,budget,end-turn,public-identity,war}.mjs, module/rules/movement.mjs : the Turn, the budget, names, steps left
- late-import module/apps/war-rules.mjs : the GM's door to this War's rules
- late-import module/net/socket.mjs : the question
