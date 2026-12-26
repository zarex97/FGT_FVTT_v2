# File Clauses: tools/build-lobby-manifest.mjs

- F1 @ `*` : A source that cannot be read stops it.
  - before `process.exit(1)` `writeFile("lobby-manifest.json"`
