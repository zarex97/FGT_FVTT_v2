---
file: tools/oracle/codec.mjs
sha: da159543831377e9
runs: tool, Node
---
# tools/oracle/codec.mjs

Writes a JavaScript value as JSON that the port to Godot can read back.

## Does

A Set, a Map, an endless number and a Rank are marked. A function is an error, unless the caller has a place for it.

## Holds

- `encode(value, at, fnSlot)`.

## Connects

None.
