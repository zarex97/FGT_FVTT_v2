# File Clauses: tools/lib/foundry.mjs

- F1 @ `locateFoundry` : Another build is refused.
  - has `if (version !== verified)`
- F2 @ `mismatches` : A key that was dropped is found, with its path.
  - run `mismatches({ a: 1, b: { c: 2 } }, { a: 1, b: {} }, "s").map((m) => m.path)` = `["s.b.c"]`
