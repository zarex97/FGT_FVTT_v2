---
file: module/domain/stamped-record.mjs
sha: b9cda4e2068b1e8f
runs: everywhere; pure (layer domain)
---
# module/domain/stamped-record.mjs

Records of what a Unit did this Turn and this Round, which go blank by themselves when read in a later one.

## Does

A record carries the Tick or Round it was written in. Read in another cycle it is blank, so no hook has to clear it. A write
always rebuilds the whole record through the same reading: a patch of some fields with a fresh stamp would bring the stale
others back to life. The declared defaults are the blank record.

## Holds

- `stampedRecord({stamp, fields})` : gives `at(raw, cycle)` to read and `write(raw, cycle, patch)` for every field to store.
  Cycle null means no combat runs, and nothing is stale.
- `TURN_RECORD` : stamped `tick`: acted, moved, attacked, movedPanels, abilitiesUsed, failedAbilities and so on.
- `ROUND_RECORD` : stamped `round`: `abilitiesUsed`, `combatInBaseThisRound`, `attackedBy`.

`module/data/actor/_shared.mjs` declares the same fields for Foundry; `test/unit/master-data.test.mjs` holds the two together.

## Connects

None.
