# File Clauses: templates/actor/effects.hbs

- F1 @ `*` : Effects with no definition have their place.
  - has `{{#if effects.unknown.length}}` `FGT.Sheet.UnknownEffects`
