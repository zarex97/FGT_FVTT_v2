---
file: test/helpers/field.mjs
sha: 95764ea8d8c565c1
runs: under vitest
---
# test/helpers/field.mjs

Bounded Fields and painted terrain as a live board has them.

## Does

Each is made from the content by the functions a cast uses, kept by the real data model, and read back by the board's own reader.

## Holds

- `fieldsOf(casts)`, `areasOf(casts)`, `compiled(id)`, `corpusAbilities()`, `prepareFields()`, `squareAround(panel, size)`.

## Connects

- import tools/lib/load.mjs, tools/lib/content.mjs, tools/lib/foundry.mjs : the content, compiled and kept
- late-import module/engine/{board,fields,terrain}.mjs : the writers and the reader
