---
file: module/apps/actor-sheet/context.mjs
sha: 233d3c52c3b0ea29
runs: client
---
# module/apps/actor-sheet/context.mjs

Gathers what each part of the sheet shows, from the documents, the board and the War.

## Does

It takes one snapshot for each draw. Figures are those in force. An ability's state is asked of the same gate its use is. What a form has not got yet, and what is not in this War, is left out.

## Holds

- `buildContext(actor, sheet)` : all of it. `abilitiesContext(actor, snapshot, turnsPerRound, boardNow)` : the cards by kind. `rankAmount(delta)`.

## Connects

- import module/apps/actor-sheet/present.mjs, module/apps/hud/present.mjs : the arithmetic, an ability's art
- import module/engine/{board,cooldown,public-ability,public-identity,war}.mjs : the board, clocks, names, the War
- import module/rules/{ability-use,costs,cs-namespacing,delivery,form,granted,identity,master-rank,options,predicate,registry,relationships,stance}.mjs : what each figure means
- import module/domain/geometry.mjs, module/domain/resources.mjs : distance, a pool's name
