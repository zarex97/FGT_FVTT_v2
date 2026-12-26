---
file: tools/oracle/targets.mjs
sha: 1123ee9fb2bd2a6c
runs: tool, Node
---
# tools/oracle/targets.mjs

Which functions are recorded for the port to Godot, under which name, and by which tests.

## Does

`importers` means every unit test that names the module. `cap` is the most cases for one function.

## Holds

- `TARGETS`.

## Connects

- path module/** : the modules
- path test/unit/*.test.mjs : the tests named one by one
