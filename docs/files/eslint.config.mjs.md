---
file: eslint.config.mjs
sha: c2c3b9613480f4d3
runs: tool, Node; in `npm run lint`
---
# eslint.config.mjs

The lint rules, and the table of which layer may import which.

## Does

1. The domain and the rules may use no global of Foundry.
2. `system.turnState` and `system.roundState` may not be read off a document, since only the projection knows if they are old.
3. The rule `client-traps` is on for all of `module/`.
The table itself is enforced by `check-layers.mjs`.

## Holds

- `LAYERS`, `ALLOWED`, `zones`, `default` : the config.

## Connects

- import @npm @eslint/js, tools/lib/eslint-client-traps.mjs : the base rules, ours
- path module/engine/io.mjs, module/engine/board.mjs, module/rules/snapshot.mjs : may read the raw records
- path module/fgt.mjs, module/engine/{scheduler-hooks,movement-hooks,faction-ownership,token-image,token-footprint,token-rotation,token-vision,terrain}.mjs, module/apps/canvas/target-region.mjs, module/apps/hud/{action-bar,pending-panel}.mjs : may write to the console
