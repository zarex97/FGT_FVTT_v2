---
file: module/rules/authoring/predicates.mjs
sha: 2b45e461c58ca6f3
runs: pure (layer rules); used by the tools
---
# module/rules/authoring/predicates.mjs

Finds every predicate in an authored document, wherever it hides, with the options it names.

## Does

It walks the whole document. A field in `PREDICATE_FIELDS` is one; `attributes` is one only under a `selection`. A field in
`NOT_PREDICATES` is passed over with all it holds. `chanceWhen` stands in both lists, and there the second wins.

## Holds

- `predicateSitesIn(doc)` : `[{where, options}]`. `PREDICATE_FIELDS`, `NOT_PREDICATES` : the second with a reason for each.

## Connects

- import module/rules/predicate.mjs : `referencedOptions`
