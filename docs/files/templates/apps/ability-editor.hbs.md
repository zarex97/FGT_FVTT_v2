---
file: templates/apps/ability-editor.hbs
sha: 1d4841577eb99012
runs: client
---
# templates/apps/ability-editor.hbs

The page of the ability editor: a rail of sections, the sections, what is wrong, and Save.

## Does

Sections are identity, limits, how it counts as a Noble Phantasm, when it fires, requirements, rule elements, where it lands and the phases. Anything the editor does not know is a box of JSON.

## Holds

Fields by their path in the draft; `phase.<n>.*` and `window.*` are read apart. Sixteen kinds of button.

## Connects

- partial templates/apps/ability-editor-field.hbs : one field of any kind
