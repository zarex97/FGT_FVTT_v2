---
file: module/apps/index.mjs
sha: cc7a3e544790a276
runs: client
---
# module/apps/index.mjs

Tells Foundry which sheet opens which document.

## Does

One sheet for every kind of Unit, one to read an Item, and the editor as the default for what it can author. The sheet to read stays there to be chosen.

## Holds

- `registerSheets()`, `FGTItemSheet`, `FGTActorSheet` : passed on.

## Connects

- path templates/item/ability.hbs : the sheet to read
- import module/apps/{enrich,image-edit,sheet-choice}.mjs, module/apps/actor-sheet/sheet.mjs, module/apps/ability-editor/index.mjs : its parts
- import module/engine/war.mjs : Classic or Revised text
