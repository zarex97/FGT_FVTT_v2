# File Clauses: tools/lib/model-check.mjs

- F1 @ `documentNameOf` : The key says which kind it is.
  - run `["!actors!x", "!items!x", "!other!x"].map((k) => documentNameOf({ _key: k }))` = `["Actor", "Item", null]`
