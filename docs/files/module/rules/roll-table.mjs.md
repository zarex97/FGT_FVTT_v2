---
file: module/rules/roll-table.mjs
sha: 3da7ca37ca7f33da
runs: pure (layer rules)
---
# module/rules/roll-table.mjs

Skills whose effect is decided by dice on a table.

## Does

A phase has one table (`entries`) or two by relation (`tables.ally`, `tables.enemy`). Each die is read by itself, so a face rolled
twice applies twice. `duplicates: reroll` rolls until the faces differ. A row may be `all`, `choose`, `upgrade` or `magnitudeIsCount`.

## Holds

- `tableFor(phase, relation)`, `rollsTable(phase, relation)`, `DUPLICATE_RULES`.
- `rollFaces(phase, rollOne, defaults)` : asynchronous; the caller gives the die.
- `entriesFor(table, results)` : `[{roll, entry}]`, in the order rolled; a face with no row gives `entry: null`.
- `choicesIn(table)` : what a wildcard row may pick, never an `all` or a `choose` row. `effectsOf(entry)`.

## Connects

- import module/rules/relations.mjs : ally or enemy
