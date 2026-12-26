---
file: test/helpers/effect-defs.mjs
sha: e497a5108e38b9fa
runs: under vitest
---
# test/helpers/effect-defs.mjs

Looks up an effect as it is written in the content.

## Does

It reads every effect's file once.

## Holds

- `effectDef(id)` : the source, or null.

## Connects

- import @npm yaml : the reader
- read packs/_source/effects/burn.yml by `readFileSync(`${DIR}/${f}`` : this and every other effect
