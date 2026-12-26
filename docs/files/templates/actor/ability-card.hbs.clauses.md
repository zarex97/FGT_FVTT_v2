# File Clauses: templates/actor/ability-card.hbs

- F1 @ `*` : A button only where there is something to press.
  - before `{{#if use.clickable}}` `data-action="{{use.action}}"` `{{else if windows.length}}` `FGT.Use.passive`
- F2 @ `{{localize "FGT.Sheet.Irreversible"}}` : The warning.
  - has `fa-triangle-exclamation`
