---
file: tools/lib/atlas/source.mjs
sha: 0630d4d93dd1b480
runs: tool, Node
---
# tools/lib/atlas/source.mjs

One source file read for the Atlas. The same file as in grail-tactics.

## Does

It gives its text, fingerprint, syntax tree, symbols and exports, and finds the place a File Clause names.

## Holds

- `Source`, `visit(tree, see)`, `fingerprint(bytes)`, `isJs(path)`.

## Connects

- import @npm acorn : the parser
