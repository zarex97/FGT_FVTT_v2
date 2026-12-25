---
file: module/engine/state-history.mjs
sha: c2f0b4721ace5fa6
runs: client (the GM's)
---
# module/engine/state-history.mjs

Remembers the state of every Unit for the last Turns, so that a rewind has something to go back to.

## Does

It is kept on the Combat, and only when somebody on the board needs it. The oldest entry is whole and each later one only what changed. A rewind
leaves the Nameless Forest's Tokens and marks as they are, and drops effects whose source is gone.

## Holds

- `RETENTION_TURNS(turnsPerRound)` : six Rounds and 2 Turns. `REWIND_EXCLUDED_RESOURCES`, `REWIND_EXCLUDED_EFFECTS`.
- `recordTurn(board, globalTurn, history, turnsPerRound)` : the new history, or null. `stateAt(history, unitId, globalTurn)`, `rewindIntents(board, history, unitIds, toTurn)`, `historyOf(combat)`, `setHistory(combat, history)`.

## Connects

- import module/rules/history.mjs, module/rules/registry.mjs : who needs it, snapshots and differences, the forest's losses
