---
file: module/engine/contract.mjs
sha: ee1c533ad13a958f
runs: client (the GM's)
---
# module/engine/contract.mjs

Tries a Contract: rolls what the rules ask, writes the outcome, and lists who could be contracted.

## Does

Every die is rolled and logged, also after one has failed. `conquestIntents` is for a dead Master's Servants, and nothing calls it.

## Holds

- `planContract({contractorId, servantId})`, `attemptContract({contractorId, servantId})` : `{ok, success, reason, rolls}`.
- `conquestIntents({killerId, deadMasterId})`, `contractCandidates(contractorId)` : with the reason where one is refused.

## Connects

- import module/rules/contract.mjs : the rules
- import module/engine/board.mjs, module/engine/public-identity.mjs : the board, and names
- import module/engine/intents.mjs, module/engine/applier.mjs : writes the Contract, the Command Spells and the log
