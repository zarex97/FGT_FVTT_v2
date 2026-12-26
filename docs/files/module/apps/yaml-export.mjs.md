---
file: module/apps/yaml-export.mjs
sha: 3d05bb45fb63aa7b
runs: client
---
# module/apps/yaml-export.mjs

Writes an ability made in the editor back as a source file for the packs.

## Does

Only what is authored goes out: no running clock, no spent uses, nothing empty. It is JSON, put in the folder `packs/_staged`, or downloaded if the server refuses it.

## Holds

- `toAuthoredSource(item)`, `exportItem(item)` : `{path}` or null.

## Connects

- import module/content/authored-fields.mjs : what is authored
