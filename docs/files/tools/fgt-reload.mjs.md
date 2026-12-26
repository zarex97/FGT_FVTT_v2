---
file: tools/fgt-reload.mjs
sha: 134b2291dbf0cddd
runs: tool, Node
---
# tools/fgt-reload.mjs

Loads the open world's page again and waits until it is ready.

## Does

Scripts are read once by a page, so a change is not seen before this. It waits a minute at most. Changed packs need `fgt-world.mjs rebuild`.

## Holds

Nothing is exported.

## Connects

- import tools/lib/cdp.mjs : which page
