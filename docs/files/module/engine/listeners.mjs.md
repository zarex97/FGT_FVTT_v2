---
file: module/engine/listeners.mjs
sha: 67ea07644a965070
runs: client; the test world binds it too
---
# module/engine/listeners.mjs

The one list of everything in the engine that listens to a hook, in the order it is bound.

## Does

The game and the tests bind the same list, so no listener runs untested. Listeners that only draw are not on it. After the last one it says that
the engine is ready, and boundaries that waited run.

## Holds

- `ENGINE_LISTENERS` : `{id, attach}`, 25 of them. `attachEngineListeners({skip})` : the ids bound.

## Connects

- import module/engine/{intel,scheduler-hooks,hgob,movement-hooks,terrain,faction-ownership,aura-grants,token-image,token-footprint,token-vision,token-rotation,invalidation-hooks,modes,concealment,seal-ends,feigned-defeat,copy,teaching,opening-choice,player-wait,end-turn,gm-slot,master-essence}.mjs : each has its `attach`
- import module/engine/fields.mjs : a field's size when an effect comes or goes
- import module/engine/marks.mjs : who sees a Bloodmark when a token moves
- import module/engine/engine-ready.mjs : says it is done
- hear @hook updateToken : for the Bloodmarks
- hear @hook createActiveEffect, @hook deleteActiveEffect : a field's size may follow an effect
