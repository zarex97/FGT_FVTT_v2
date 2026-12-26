# File Clauses: templates/apps/war-rule-fields.hbs

- F1 @ `*` : The reason is on the closed field.
  - has `{{#if row.lockedReason}}data-tooltip="{{row.lockedReason}}"{{/if}}`
