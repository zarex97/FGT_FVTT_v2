# File Clauses: templates/hud/pending-panel.hbs

- F1 @ `*` : A row with no card has no button.
  - before `{{#unless row.messageId}}` `fgt-pending__note` `{{else}}` `data-action="jump"`
