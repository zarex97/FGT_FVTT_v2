---
file: tools/oracle/record-setup.mjs
sha: 36142321512d2f71
runs: tool, Node; under vitest
---
# tools/oracle/record-setup.mjs

Records the calls of `computeDamage`.

## Does

It stands in for the damage module while the golden test runs.

## Holds

Nothing is exported.

## Connects

- import @npm vitest, tools/oracle/record-lib.mjs : the stand-in, the recorder
- path module/rules/damage/pipeline.mjs : what is recorded
