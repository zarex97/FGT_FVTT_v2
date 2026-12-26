# File Clauses: module/rules/named-units.mjs

- F1 @ `trueNameSlug` : An Alter has a name of its own.
  - run `["Jeanne d'Arc", "Jeanne d'Arc (Alter)", "Cú Chulainn", " "].map(trueNameSlug)` = `["jeanne-d-arc", "jeanne-d-arc-alter", "cu-chulainn", null]`
- F2 @ `annotateAllies` : A Unit is not its own ally.
  - has `n.id !== u.id && relationOf(u, n, board) === "ally"`
- F3 @ `annotateAllies` : The distance is measured from anchor panels, not from footprints.
  - has `chebyshev(u.panel, n.panel)`
