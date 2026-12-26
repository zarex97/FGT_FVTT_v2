---
file: module/rules/cs-registry.mjs
sha: f2ab971d18b635df
runs: browser; filled at `setup` (layer rules)
---
# module/rules/cs-registry.mjs

The Command Spells there are, by content id. Open by design: a module's pack may add more.

## Does

`load` empties it and takes every document with a `contentId` and a `timing`, which is what makes it a command.

## Holds

- `CommandSpellRegistry` : `load(documents)`, `get(id)`, `all()`, `size`. An entry: `cost`, `costByMasterRank`, `requirements`,
  `timing`, `blockedWhen`, `effect`, `permanentConsequence`, `overridesValidation`, `description`.

## Connects

None.
