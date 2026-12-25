---
file: module/rules/fields/pool.mjs
sha: 3536883a0b1cb3f1
runs: pure (layer rules)
---
# module/rules/fields/pool.mjs

Divides the Health a field drained between those it heals, never more than was drained.

## Does

The owner's player chooses how much the first gets, and the second gets the rest. With no answer the split is even, and the
odd point goes to the first.

## Holds

- `splitPool(pool, beneficiaries, first)`, `distributePool(pool, beneficiaries)` : `[{unitId, amount}]`, none of them 0.

## Connects

None.
