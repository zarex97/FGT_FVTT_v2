# File Clauses: module/rules/authoring/predicates.mjs

- F1 @ `predicateSitesIn` : A site is named by its path.
  - run `predicateSitesIn({ rules: [{ predicate: ["a", "not:b"] }] })` = `[{ where: "rules[0].predicate", options: ["a", "b"] }]`
- F2 @ `predicateSitesIn` : A Unit's own Attributes are no predicate; a selection's are.
  - run `[predicateSitesIn({ attributes: ["servant"] }).length, predicateSitesIn({ selection: { attributes: ["servant"] } }).length]` = `[0, 1]`
- F3 @ `predicateSitesIn` : Nothing inside `chanceWhen` is found, though a `UseFailure` puts real predicates there.
  - run `predicateSitesIn({ chanceWhen: [{ predicate: ["a"], chance: 1 }] })` = `[]`
