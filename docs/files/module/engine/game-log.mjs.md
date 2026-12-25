---
file: module/engine/game-log.mjs
sha: 533d7834da1c85f2
runs: client (the GM's)
---
# module/engine/game-log.mjs

Stores the War's log, moves old entries to a journal, and exports it.

## Does

The last 200 stay on the Combat, older ones go to a journal only the GM may open, a hundred to a page, as JSON. The journal is written before
the Combat, so a failure between them leaves entries twice and never lost. The export has the War's own rules and its Units with their rolls.

## Holds

- `record(fields, combat, at)`, `override(seq, opts)`, `fullLog(combat)`, `query(filter, combat)`, `exportLog(combat)` : JSON text.

## Connects

- import module/rules/game-log.mjs : shapes and splits
- import module/engine/war.mjs, module/domain/war-rules.mjs : the War and its rules
