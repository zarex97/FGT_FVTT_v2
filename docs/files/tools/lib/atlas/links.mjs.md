---
file: tools/lib/atlas/links.mjs
sha: 6457b4954e0312cd
runs: tool, Node
---
# tools/lib/atlas/links.mjs

Finds the links the code itself shows. The same file as in grail-tactics.

## Does

For the System it sees imports, paths, hooks also when a loop names them, flags, settings, socket operations and templates called by a name.

## Holds

- `Places`, `readFile(source, places)`, `allLinks(read)`.

## Connects

- import tools/lib/atlas/source.mjs, tools/lib/atlas/repo.mjs : one file read, what differs here
- path lang/en.json : where a text key leads
