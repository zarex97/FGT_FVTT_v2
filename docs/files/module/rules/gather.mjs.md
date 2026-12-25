---
file: module/rules/gather.mjs
sha: 4526fe0177e0b450
runs: pure (layer rules)
---
# module/rules/gather.mjs

Who may Gather for whose pool, and how much. The bar's offer and the press both ask here.

## Does

The Servant whose pool it is authors `gather: {resource, by: {self, master, ally}, regionScaled}`. A role it does not name may not
Gather. The Master is the one of the contract, not any Master. A pool that is full is offered with `full`, and the press refuses it.

## Holds

- `gatherOffers(unit, board)` : `[{ownerId, resource, amount, regionScaled, value, max, full}]`.
- `gatherRole(unit, owner, board)` : `self`, `master`, `ally` or null.

## Connects

- import module/rules/relations.mjs : who is an ally
