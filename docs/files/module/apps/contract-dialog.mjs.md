---
file: module/apps/contract-dialog.mjs
sha: 690f85bb6d53079c
runs: client
---
# module/apps/contract-dialog.mjs

A window of the Servants on the board and what a Contract with each would take.

## Does

Those that cannot be had are listed too, with the reason. The try runs on the GM's client, and the window then draws again.

## Holds

- `ContractDialog` : `open(contractorId)`.

## Connects

- path templates/apps/contract-dialog.hbs : the page
- ask @operation attemptContract : tries it
- import module/engine/contract.mjs, module/engine/public-identity.mjs : the candidates, their names
- late-import module/net/socket.mjs : the question
