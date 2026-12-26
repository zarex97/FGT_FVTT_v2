---
file: tools/release.mjs
sha: a745d5d5ada2fb95
runs: tool, Node; the release workflow
---
# tools/release.mjs

Writes a version and its addresses into `system.json`.

## Does

Both addresses name that very version, so an installed System is brought to that build.

## Holds

Nothing is exported.

## Connects

- path system.json : read, stamped and written back
- blind `readFile(path, "utf8")` : `system.json`
- blind `writeFile(path` : `system.json`
