---
file: module/apps/hud/action-bar.mjs
sha: 101396873323d4c6
runs: client
---
# module/apps/hud/action-bar.mjs

The bar under the board: the selected Unit's face, bars, effects, and a slot for all it can do.

## Does

1. It shows the token one controls and owns. It draws again on every hook that can change a slot, at most once in 60 ms.
2. A slot asks the gate and the budget. A dead one is grey, and its press says why.
3. During a Counter it is armed: only an attack, or a Noble Phantasm, may be pressed, and it must catch the attacker.
4. Fields and platforms one may end have slots too, and one can be painted again.
5. A ride, and where the Storm Border comes up, are aimed here first.
6. A right click pins a slot, for this user. When it would cover its own Unit, the view slides.

## Holds

- `ActionBar` : `attach()`, `instance`, `armForCounter(terms)`, `disarmCounter()`, `onUseSlot`, `declareCounterWith(actor, item)`, `turnFacing(actor, steps)`, `togglePin(actorId, abilityId)`.
- `BAR_REFRESH_HOOKS`. `rideFrom(actor, {ability, context})`.

## Connects

- path templates/hud/action-bar.hbs : the page
- hear @hook controlToken, @hook updateToken, @hook createToken, @hook deleteToken, @hook updateActor : a Unit changed
- hear @hook createItem, @hook updateItem, @hook deleteItem, @hook createActiveEffect, @hook updateActiveEffect, @hook deleteActiveEffect : what it holds changed
- hear @hook updateCombat, @hook fgtBudgetChanged, @hook fgtFieldChanged : the Turn, the budget, a field
- hear @hook fgtOfferReshape : opens the painter at a Turn's end
- ask @operation declareCounter, @operation deactivateField, @operation deactivatePlatform : on the GM's client
- import module/apps/hud/{present,turn-line,turn-panel}.mjs, module/apps/actor-sheet/present.mjs, module/apps/{ornament,ui-style}.mjs : what it shows
- import module/engine/{attack-preflight,board,budget,fields,queued-ends,war}.mjs : the budget, the War
- import module/rules/{ability-use,actions,bounded-fields,budget,costs,counter,form,identity,modes,movement,options,platforms,predicate,registry}.mjs, module/domain/{enums,resources}.mjs : what may be done
- late-import module/apps/{index,choice-dialog,intel-window}.mjs, module/apps/actor-sheet/sheet.mjs, module/apps/canvas/targeting-layer.mjs : the doors to use and to aim
- late-import module/engine/{actions,dimension,fields}.mjs, module/net/socket.mjs : what a slot runs
