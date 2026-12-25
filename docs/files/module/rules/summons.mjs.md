---
file: module/rules/summons.mjs
sha: 0ab0b9ad6a653d31
runs: pure (layer rules)
---
# module/rules/summons.mjs

Which summons have reached the end of their time on the board.

## Does

A summon with `expiresAt` leaves when that Tick has come. A platform's or structure's clock is another matter and is passed by.

## Holds

- `expiredSummonIds(board, tick)` : ids in the board's order.

## Connects

- import module/domain/tick.mjs : the one comparison of clocks
