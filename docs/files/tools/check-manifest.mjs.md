---
file: tools/check-manifest.mjs
sha: 080b3e2cecb91723
runs: tool, Node
---
# tools/check-manifest.mjs

Fails when `system.json` names a file that is not there, or lacks what Foundry needs.

## Does

It needs the built stylesheet, so it runs after the build.

## Holds

Nothing is exported.

## Connects

- read system.json by `readFile("system.json", "utf8")` : the manifest
