---
file: module/engine/glass-game.mjs
sha: 94cb3eac16f05251
runs: client (the GM's)
---
# module/engine/glass-game.mjs

Nursery Rhyme's rewind: gives Units back the state of some Turns ago.

## Does

Effect 1 counts Turn ends with an enemy within 3 panels. When the clock is full it turns everyone back but herself. The clock is hers and is
written each time it changes. A card names whom it turned back, and by how many Turns.

## Holds

- `rewindScript(ctx)`, `glassGameScript(ctx)` : lists of intents. `glassGameLine(entry, nameOfUnit, t)`, `postGlassGame(entry)`.

## Connects

- import module/rules/glass-game.mjs, module/rules/relations.mjs, module/domain/geometry.mjs : who counts, and the clock
- import module/engine/state-history.mjs, module/engine/intents.mjs : the old state as intents
- import module/engine/war.mjs : only the War's GM posts
- late-import module/engine/board.mjs, module/engine/public-identity.mjs : names
