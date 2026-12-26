---
file: module/apps/ability-editor/present.mjs
sha: b23b611804e84ef7
runs: pure
---
# module/apps/ability-editor/present.mjs

What the ability editor shows, from a draft: its rail of sections and a row for each field.

## Does

Every field a descriptor has gets a row, an empty one too. What no descriptor knows keeps its row and is shown as text, so it is not lost.

## Holds

- `formRows(descriptor, value, prefix)`, `sectionState(section, draft)` : `empty`, `partial` or `done`. `railRows(draft, itemType, {current})`, `elementRows(draft, bucket)`, `requirementRows(draft, itemType)`, `phaseRows(draft)`, `timingRow(draft)`, `selectionRow(draft)`.

## Connects

- import module/apps/ability-editor/predicate-builder.mjs : a condition as rows
- import module/rules/authoring/{ability,elements,fields,phases,requirements,timing}.mjs, module/rules/windows.mjs : the descriptors
