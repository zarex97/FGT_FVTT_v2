---
file: tools/build-lobby-manifest.mjs
sha: 1fca7d684b646978
runs: tool, Node
---
# tools/build-lobby-manifest.mjs

Writes `lobby-manifest.json`: the War Rules and the Servants, for the Lobby, where no game runs.

## Does

It reads the packs' sources, compiles them and stops at an error. Git does not hold the file; `npm run build` makes it.

## Holds

Nothing is exported.

## Connects

- import tools/lib/load.mjs, tools/lib/content.mjs, tools/lib/lobby-manifest.mjs : reading, compiling, choosing
- path lang/en.json : the words
- write @data lobby-manifest.json by `writeFile("lobby-manifest.json"` : the file the Lobby reads
