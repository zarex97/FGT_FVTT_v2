---
file: system.json
sha: 478a4c05f946dde4
runs: Foundry
---
# system.json

The manifest Foundry reads: what the System is called, what it loads, its kinds of document, its packs.

## Does

The version and the addresses are stamped when a release is made. `verified` is the build the tests demand.

## Holds

`esmodules`, `styles`, `languages`, `documentTypes`, `packs`, `grid`.

## Connects

- load module/fgt.mjs by `"esmodules": ["module/fgt.mjs"]` : the start
- load lang/en.json by `"path": "lang/en.json"` : the words
- load @data styles/fgt.css by `"styles": ["styles/fgt.css"]` : made by the build
