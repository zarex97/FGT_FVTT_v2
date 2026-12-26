---
file: vitest.config.mjs
sha: 1c477338bb852c94
runs: tool, Node
---
# vitest.config.mjs

How the tests run: which files, in Node, with Foundry's dice and hooks let in.

## Does

It has no setup file; a test that needs Foundry loads it itself.

## Holds

- `default` : the config.

## Connects

- import @npm vitest, tools/lib/foundry-client-plugin.mjs : the runner, the plugin
