---
file: module/apps/hud/turn-line.mjs
sha: 323bf6d2a79bfaaa
runs: client
---
# module/apps/hud/turn-line.mjs

A line that says whose Turn it is when no Unit is selected, and a notice when it becomes one's own.

## Does

It stands where the action bar would. The notice comes once a Turn, and not while the Turn is being opened. The GM gets none.

## Holds

- `paintTurnLine(shown)`, `announceTurn()`.

## Connects

- import module/apps/hud/turn-panel.mjs : the words
- import module/engine/{board,end-turn,war}.mjs : which Turn, is it this user's
