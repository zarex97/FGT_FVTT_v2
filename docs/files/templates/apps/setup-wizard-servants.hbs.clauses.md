# File Clauses: templates/apps/setup-wizard-servants.hbs

- F1 @ `*` : Only a rolled line has the die.
  - before `{{#if line.rollable}}` `data-action="reroll"`
