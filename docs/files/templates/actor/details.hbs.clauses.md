# File Clauses: templates/actor/details.hbs

- F1 @ `*` : The true name is within the GM's half.
  - before `{{#if isGM}}` `name="system.trueName"` `FGT.Sheet.IdentityGMOnly`
