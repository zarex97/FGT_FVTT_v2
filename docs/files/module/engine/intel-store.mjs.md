---
file: module/engine/intel-store.mjs
sha: 58bdf7eee933d181
runs: client (the War's GM writes)
---
# module/engine/intel-store.mjs

A Faction's Notebook: one Journal Entry for each Faction and War, with what it knows of others.

## Does

Its players may read it and nobody else. The whole state is one JSON text in a flag, since an object in a flag is merged and a deleted key would
stay. Writes wait for one another. Older notebooks, one per player, are folded in once.

## Holds

- `intelOn(war)`, `emptyDossier()`, `stateOf(journal)` : `{dossiers, ledger}`. `playersOf(factionId, war)`, `factionOfUser(user, war)`.
- `notebookOf(factionId, war)`, `ensureNotebook(factionId, war)`, `changeNotebook(factionId, change, war)`, `dossierOf(factionId, unitId, war)`, `foldPlayerNotebooks(war)`.

## Connects

- import module/engine/war.mjs, module/engine/board.mjs : the rule, the War's GM, the roster
- import module/rules/intel.mjs : an empty ledger
