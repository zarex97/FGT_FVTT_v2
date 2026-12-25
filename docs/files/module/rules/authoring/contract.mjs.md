---
file: module/rules/authoring/contract.mjs
sha: bb209d540d010a2e
runs: pure (layer rules)
---
# module/rules/authoring/contract.mjs

The form every descriptor must have, and a reader of `case` labels for the tests that hold tables to their engine.

## Does

`describeTable` throws while the module loads when a row is malformed or an id comes twice, since a missing row would be a
keyword nobody is ever offered. A descriptor needs an id, a label, a hint, and fields of known types; a select needs choices.

## Holds

- `describeTable(entries)` : frozen, by id. `descriptorProblems(entry)` : all of them at once.
- `casesIn(source, fnName)` : the `case "x"` labels of a source text, or of one function in it.

## Connects

- import module/rules/authoring/fields.mjs : the known types
