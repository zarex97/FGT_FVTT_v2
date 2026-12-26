---
file: templates/apps/ability-editor-field.hbs
sha: 9f4a717c2cd206e0
runs: client
---
# templates/apps/ability-editor-field.hbs

One field of the ability editor, drawn by its type.

## Does

The types are tick, list, Rank, effect, number, JSON, words with commas, condition, and text for the rest. A new rule element needs no template.

## Holds

The control named `{{name}}`.

## Connects

- partial templates/apps/predicate-builder.hbs : a condition
