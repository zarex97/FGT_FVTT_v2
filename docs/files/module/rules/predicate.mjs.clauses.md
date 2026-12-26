# File Clauses: module/rules/predicate.mjs

- F1 @ `test` : Nothing asked is met, and `not:` negates.
  - run `[test([], { options: new Set() }), test(null, { options: new Set() }), test(["not:a"], { options: new Set(["a"]) })]` = `[true, true, false]`
- F2 @ `testStatement` : An unknown operator throws.
  - run `test([{ xor: ["a"] }], { options: new Set() })` throws `Unknown predicate operator`
- F3 @ `testStatement` : In `anyOf` the `not:` prefix is not read.
  - run `test([{ anyOf: ["not:a"] }], { options: new Set() })` = `false`
- F4 @ `rank` : `+1` after a path means one step up.
  - run ``test([{ rankGte: ["@self.str", "@target.str+1"] }], { options: new Set(), refs: { self: { str: "A" }, target: { str: "B" } } })`` = `true`
- F5 @ `referencedOptions` : It gives the bare name.
  - run `[...referencedOptions(["not:a", { or: ["b", { anyOf: ["c"] }] }])]` = `["a", "b", "c"]`
