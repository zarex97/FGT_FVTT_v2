---
file: tools/oracle/vitest.oracle.config.mjs
sha: ce7ee988faee1713
runs: tool, Node; under vitest
---
# tools/oracle/vitest.oracle.config.mjs

The tests' config with a recorder added.

## Does

A recorded test is much slower, so it has a minute.

## Holds

`default` : the config.

## Connects

- import @npm vitest, vitest.config.mjs : the project's own config
- path tools/oracle/record-setup.mjs : the recorder when none is named
- env @env ORACLE_SETUP : the recorder
