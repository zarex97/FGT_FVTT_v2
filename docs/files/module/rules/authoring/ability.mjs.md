---
file: module/rules/authoring/ability.mjs
sha: 756c53886989ea23
runs: pure (layer rules)
---
# module/rules/authoring/ability.mjs

The ability's own fields, in the eight sections the editor shows.

## Does

Three sections list fields; the other five are empty here and filled by other tables. What the engine writes in play is in
`RUNTIME_FIELDS` and gets no input. `EDITABLE_FIELDS` is made from the sections.

## Holds

- `SECTIONS`, `EDITABLE_FIELDS`, `FIELD_DESCRIPTORS`, `RUNTIME_FIELDS`, `ABILITY_KINDS`.
- `fieldGroupsFor(itemType)` : a Class Skill has no `npScoping` section.

## Connects

- import module/rules/authoring/contract.mjs : `describeTable`
