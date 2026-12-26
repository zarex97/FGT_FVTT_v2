---
file: tools/lib/eslint-client-traps.mjs
sha: c69db074c5d83edf
runs: tool, Node; in `npm run lint`
---
# tools/lib/eslint-client-traps.mjs

A lint rule against writes that Foundry's client loses in silence.

## Does

It finds five: `updateSource` or a write to `_source` before an update is sent, a change to the data argument before a creation, an `update` after `updateSource`, and a `dataModels` list replaced whole.

## Holds

`default` : the rule `client-traps`.

## Connects

None.
