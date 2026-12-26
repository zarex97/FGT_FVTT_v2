---
file: module/apps/ability-editor/editor.mjs
sha: 681925e4f16a1254
runs: client (a GM's)
---
# module/apps/ability-editor/editor.mjs

The window where a GM writes an ability: what it is, its limits, its aim, its phases, its rule elements.

## Does

1. It works on a copy. Nothing is written until Save, which refuses while the check finds a fault.
2. The check asks the engine: keys no reader knows, effects, anchors, shapes, clocks that cannot be read.
3. What a form sends is merged into what is there, so a key the window does not know is kept. An unknown phase is shown as JSON.
4. A player who opens it gets the sheet to read.
5. The effects written in a phase's `effects` list are not checked, only those in its `rules`.

## Holds

- `AbilityEditor` : `open(item)`.
- `entryValue(type, value)` : what one field of an effect stores, undefined for none. `schematicSvg(rows)` : a shape drawn small.

## Connects

- path templates/apps/ability-editor.hbs : the page
- import module/apps/ability-editor/{present,predicate-builder}.mjs, module/apps/sheet-choice.mjs : its rows, conditions, who may edit
- import module/rules/authoring/{elements,fields,phases,requirements}.mjs, module/rules/elements.mjs, module/rules/registry.mjs, module/rules/targeting/vocabulary.mjs : the words there are
- import module/domain/tick.mjs, module/engine/war.mjs : a clock as Turns
- late-import module/apps/yaml-export.mjs : writes a source file
