# File Clauses: templates/actor/header.hbs

- F1 @ `*` : No form within the form.
  - lacks `<form `
  - has `name="system.{{bar.key}}.value"` `name="system.{{bar.key}}.max"`
- F2 @ `{{#if isEditable}}` : Only one who may edit has the name as a field.
  - has `isEditable`
