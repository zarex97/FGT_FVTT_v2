---
file: tools/check-world.mjs
sha: 1a007f14a449cbfd
runs: tool, Node
---
# tools/check-world.mjs

Asks the test world and a real one the same questions, and fails where they differ in a way nobody wrote down.

## Does

Four differences are meant: Foundry drops or bends a write in silence, and the test world throws. Three more questions go to the real world only. It needs a browser with the world open, and writes to it and puts back.

## Holds

`PROBES`, `CLIENT_PROBES`.

## Connects

- import test/helpers/world.mjs : the test world
- import tools/lib/cdp.mjs : the real one
- import tools/lib/foundry.mjs, tools/lib/foundry-client-hooks.mjs : Foundry's dice in Node
