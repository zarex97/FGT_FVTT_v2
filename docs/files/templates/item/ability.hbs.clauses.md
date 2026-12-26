# File Clauses: templates/item/ability.hbs

- F1 @ `{{{enrichedDescription}}}` : The text comes with its links made.
  - has `fgt-sheet__description`
- F2 @ `*` : Keys are for a GM.
  - before `{{#if isGM}}` `{{rule.key}}`
