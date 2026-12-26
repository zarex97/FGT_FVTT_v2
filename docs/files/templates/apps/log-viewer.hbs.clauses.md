# File Clauses: templates/apps/log-viewer.hbs

- F1 @ `*` : Only a GM has the gavel.
  - before `{{#if ../isGM}}` `data-action="overrideEntry"`
