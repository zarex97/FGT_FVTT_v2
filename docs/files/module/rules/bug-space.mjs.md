---
file: module/rules/bug-space.mjs
sha: 7f8d90d183e438c0
runs: pure (layer rules)
---
# module/rules/bug-space.mjs

Kazuradrop's Bug Space: who is held off the board, how many fit, and where they land when forced out.

## Does

A held Unit is off the board, so nothing that walks the board reaches it and its clocks stand. One a sweeping Attack strikes is
back for that Attack. Forced out, each lands on a random free panel within 2, or the nearest further out that fits its size.

## Holds

- `isOffBoard(actor)`, `bugSpaceCapacity(items)` : read off the ability, more in a mode it names.
- `forcedLandings(units, at, board, rand, within)` : a panel for each that could land.

## Connects

- import module/domain/geometry.mjs : the distance
