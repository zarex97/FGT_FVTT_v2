# File Clauses: templates/classic/hud/action-bar.hbs

- F1 @ `*` : No gauges and no effects.
  - lacks `data-gauge` `{{#each effects`
  - has `data-action="useSlot"` `data-action="openIntel"`
