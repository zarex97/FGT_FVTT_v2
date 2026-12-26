---
file: tools/lib/foundry-client-plugin.mjs
sha: 41f2a6f102bdc8b0
runs: tool, Node; under vitest
---
# tools/lib/foundry-client-plugin.mjs

The same two jobs for the tests, as a plugin of vitest.

## Does

Without a copy of Foundry it does nothing, and the first test that needs one fails with the reason.

## Holds

- `foundryClientPlugin()`.

## Connects

- import tools/lib/foundry.mjs : where the copy is
