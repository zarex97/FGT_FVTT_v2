---
file: tools/lib/load.mjs
sha: c9805af1fe28bf1b
runs: tool, Node
---
# tools/lib/load.mjs

Reads the packs' sources and the list of pictures from the disk.

## Does

A file that is no YAML is a problem with its line. A folder that is missing gives an empty list.

## Holds

- `loadSource(root)` : `{files, problems}`. `loadAssets(root)`.

## Connects

- import @npm yaml : the reader
- import tools/lib/content.mjs : `indexAssets`
- blind `readFile(abs, "utf8")` : each source
