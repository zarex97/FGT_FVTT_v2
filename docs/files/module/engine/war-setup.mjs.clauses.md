# File Clauses: module/engine/war-setup.mjs

- F1 @ `GRID_REQUIREMENTS` : Squares, one panel each, no diagonal for Foundry's ruler.
  - run `GRID_REQUIREMENTS` = `{ "grid.type": 1, "grid.distance": 1, "grid.units": "panels", "grid.diagonals": 6 }`
- F2 @ `commitWar` : Refusals come first, then the Combat, then its rules, then the units.
  - before `if (refusals.length > 0)` `await ensureScene(`
  - before `"system.factions": roster` `await createMasterFor(`
  - before `await deployTokens(` `await markCopyPicksDue()`
