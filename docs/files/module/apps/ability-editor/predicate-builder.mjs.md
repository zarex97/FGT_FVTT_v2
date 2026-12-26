---
file: module/apps/ability-editor/predicate-builder.mjs
sha: 2dfe98dc92b22b63
runs: pure
---
# module/apps/ability-editor/predicate-builder.mjs

Turns a condition into rows of lists to choose from, and back again unchanged.

## Does

What it cannot show as lists stays as text. Which `@` paths are offered depends on where the condition stands, since not every path exists everywhere.

## Holds

- `builderRows(predicate, scope, base)`, `toPredicate(rows)`, `refChoicesFor(scope)`, `patchRows(rows, inputs)` : writes a form's answers back in.

## Connects

- import module/rules/facets.mjs, module/domain/enums.mjs : the words an option may have
