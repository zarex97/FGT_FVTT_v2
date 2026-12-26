---
file: module/rules/bloodmarks.mjs
sha: 98d07aa746a9c776
runs: pure (layer rules)
---
# module/rules/bloodmarks.mjs

Medusa's Bloodmarks: whether four of them are the corners of a square, and who sees a mark.

## Does

A square of 5, 7 or 9 panels, by its four corners, in any order. A fifth mark spoils nothing. Her own side always sees her marks;
another side only while one of its Units is near enough.

## Holds

- `completedSquare(marks)` : `{panels, size, corners}` or null. `squareFrom(marks)` : for exactly four. `LEGAL_SIZES`.
- `markSeenBy(mark, viewer, factions, units)`.

## Connects

- import module/domain/geometry.mjs : the distance
- import module/rules/factions.mjs : whose player, and who is allied
