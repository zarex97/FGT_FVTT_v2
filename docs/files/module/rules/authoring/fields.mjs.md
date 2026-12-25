---
file: module/rules/authoring/fields.mjs
sha: 136a89cd25527528
runs: pure (layer rules)
---
# module/rules/authoring/fields.mjs

The twelve kinds of input the editor has, and how a value is checked, read from a form, and shown in one.

## Does

Empty is always accepted: a form half filled in is normal. A span and a number are checked here; a select's choices are the
table's business. A token list is typed as text and stored as a list.

## Holds

- `FIELD_TYPES`, `isFieldType(type)`, `validateFieldValue(type, value)` : `{ok, reason}`.
- `coerceFieldValue(type, value)` : from the form. `displayFieldValue(type, value)` : to it.

## Connects

- import module/domain/tick.mjs : reads a span
