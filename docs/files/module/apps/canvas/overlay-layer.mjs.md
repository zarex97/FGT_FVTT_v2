---
file: module/apps/canvas/overlay-layer.mjs
sha: 8f7096ac112c51b2
runs: client
---
# module/apps/canvas/overlay-layer.mjs

Draws on the board what one should know before choosing: the ZON, an enemy's reach, a guarded Master, the Grail.

## Does

1. For the Unit selected: its Master's zone, red when it stands outside, and what pulls it.
2. For the token under the pointer: how far its Normal Attack reaches.
3. Always: the platforms with their level, and the Grail with its two panels.
It never takes a click, and the setting `showOverlays` turns it all off.

## Holds

- `OverlayLayer` : `hover(token)`, `refresh()`. `registerOverlayLayer()`, `attachOverlays()`.
- `DRAWN` : the changes it draws again for.

## Connects

- hear @hook controlToken, @hook hoverToken, @hook fgtUnitMoved, @hook fgt.invalidate : when to draw again
- import module/engine/board.mjs, module/domain/geometry.mjs, module/rules/platforms.mjs, module/rules/zon.mjs : the board, panels, reach, the zone
