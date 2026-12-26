---
file: tools/lib/foundry.mjs
sha: b3c785fd85622e97
runs: tool, Node
---
# tools/lib/foundry.mjs

Loads Foundry's real data layer into Node, and this System's data models into it.

## Does

It looks in `FOUNDRY_PATH`, then `../grail-tactics/upstream`, then `../foundryVTT_copy`, and refuses a build other than the one `system.json` is verified on. The globals `foundry`, `CONFIG` and `game` are then there for tests and tools.

## Holds

- `locateFoundry({path})`, `loadFoundry(options)`, `installSystem()`.
- `sourceForm(value)`, `firstMismatch(requested, applied, path)`, `mismatches(requested, applied, path)` : what Foundry did not keep.

## Connects

- path system.json : the build, the kinds of document
- env @env FOUNDRY_PATH : where the copy is
- read @data upstream/package.json by `readFileSync(join(app, "package.json"), "utf8")` : the copy's build
- load @data upstream/common/server.mjs by `"common", "server.mjs"` : Foundry's data layer
- load module/data/index.mjs by `"module", "data", "index.mjs"` : our models
