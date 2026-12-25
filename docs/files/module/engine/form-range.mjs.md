---
file: module/engine/form-range.mjs
sha: 5d3364afac53f1c4
runs: client (the GM's)
---
# module/engine/form-range.mjs

The Gigantic Horror's Range, which grows while nobody is in reach, and the card of the Attack it owes.

## Does

A Turn's end with a Unit in reach marks the Round. A Round without a mark adds 1; an Attack sets it back. It Attacks the nearest Unit.

## Holds

- `nearestTo(u, board)`, `inReach(u, board)`, `noteFormReach(board, round)`, `growFormRanges(board, {round})` : who grew.
- `resetFormRange(attackerId)`, `announceGmTurn(board)`.

## Connects

- import module/rules/compulsion.mjs, module/domain/geometry.mjs : who is nearest, and in Range
- import module/engine/board.mjs, module/engine/intents.mjs, module/engine/applier.mjs : writes the bonus
- import module/engine/public-identity.mjs : names on the card
