---
file: module/rules/predicate.mjs
sha: f5a2c2a457436e42
runs: pure (layer rules); used by the tools
---
# module/rules/predicate.mjs

Tests a predicate: conditions written as data, over a set of option strings.

## Does

A predicate is a list, and all of it must hold; an empty one holds. A bare string asks whether the option is in the set, and
`not:` turns it round. Numbers and Ranks are compared through `@` paths into `ctx.refs`. An unknown operator throws, and so does a
path that is no number. A side with no Rank never meets `rankGte`.

## Holds

- `test(predicate, ctx)`, `testStatement(s, ctx)`.
- `explain(predicate, ctx)` : `[{text, passed}]`; a statement that throws counts as failed.
- `referencedOptions(predicate)` : every option named, without its `not:`.

## Connects

- import module/domain/rank.mjs : compares Ranks
- import module/rules/facets.mjs : words an option as a sentence
