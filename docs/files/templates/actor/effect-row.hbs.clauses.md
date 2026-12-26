# File Clauses: templates/actor/effect-row.hbs

- F1 @ `*` : The button is for a GM, and for what can go.
  - before `{{#if removable}}` `{{#if @root.isGM}}` `data-action="removeEffect"`
- F2 @ `*` : No Turns left falls to the endless sign.
  - has `{{#if remaining}}` `∞`
