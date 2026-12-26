---
file: test/unit/helpers/corpus.mjs
sha: db46a64948323a5f
runs: under vitest
---
# test/unit/helpers/corpus.mjs

Every option that some condition in the content names.

## Does

It reads all sources and walks them with the engine's own walker.

## Holds

- `corpusOptions()`.

## Connects

- import @npm yaml, module/rules/authoring/predicates.mjs : the reader, the walker
- blind `readFileSync(join(p, f), "utf8")` : each source
