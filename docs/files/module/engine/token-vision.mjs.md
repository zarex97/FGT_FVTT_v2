---
file: module/engine/token-vision.mjs
sha: 3ae4ab56d26b09a7
runs: client; a GM's writes
---
# module/engine/token-vision.mjs

Gives each token the sight of its Unit's Detect.

## Does

Panels become the scene's units of distance. A token gets it as it is made, and again when Detect, the Class, an effect or the Unit's place
changes. At load every placed token is set right. Concealment that comes or goes only asks the canvas to look again.

## Holds

- `TokenVision` : `attach()`. `sightFor(actor, board)` : null for what is no Unit. `syncVision(actor)`, `backfillVision()`.

## Connects

- import module/rules/identity.mjs, module/rules/snapshot.mjs, module/rules/concealment.mjs : how far it sees
- import module/engine/token-sync.mjs, module/engine/board.mjs : its tokens, and the Unit
- late-import module/engine/board.mjs : a Caster sees by where it stands
- hear @hook preCreateToken, @hook updateActor, @hook fgtUnitMoved : when it may change
- hear @hook createActiveEffect, @hook updateActiveEffect, @hook deleteActiveEffect : an effect changes Detect, or a Unit is Concealed
