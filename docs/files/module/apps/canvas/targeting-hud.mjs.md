---
file: module/apps/canvas/targeting-hud.mjs
sha: c34512ae7a536af1
runs: client
---
# module/apps/canvas/targeting-hud.mjs

The small panel beside the pointer while one aims: who is hit, for how much, and why not.

## Does

Those the area caught and the rules left out are listed with the reason. It draws itself, since it follows the pointer. Names are the public ones.

## Holds

- `TargetingHUD` : `setLabel(label, hint)`, `update(option)`, `close()`.

## Connects

- import module/rules/preview.mjs, module/rules/targeting/resolve.mjs, module/engine/public-identity.mjs : the range, who is shown, names
