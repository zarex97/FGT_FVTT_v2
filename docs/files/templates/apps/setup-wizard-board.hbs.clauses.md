# File Clauses: templates/apps/setup-wizard-board.hbs

- F1 @ `*` : An error stands in the table's place.
  - before `{{#if baseError}}` `{{baseError}}` `{{else}}` `fgt-setup__bases`
