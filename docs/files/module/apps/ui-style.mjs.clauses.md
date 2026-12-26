# File Clauses: module/apps/ui-style.mjs

- F1 @ `uiTemplate` : Only those two differ.
  - run `["systems/fgt/templates/chat/attack.hbs", "systems/fgt/templates/chat/skill.hbs"].map((p) => uiTemplate(p, "classic") === p)` = `[false, true]`
- F2 @ `uiStyle` : With no setting yet it is Nocturne.
  - run `uiStyle()` = `"nocturne"`
