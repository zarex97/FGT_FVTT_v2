# File Clauses: module/rules/authoring/fields.mjs

- F1 @ `validateFieldValue` : A span that cannot be read is refused, and an empty one is not.
  - run `[validateFieldValue("tickExpr", "soon").ok, validateFieldValue("tickExpr", "").ok, validateFieldValue("tickExpr", "1◈").ok]` = `[false, true, true]`
- F2 @ `coerceFieldValue` : A list goes to text and back unchanged.
  - run `coerceFieldValue("tokenList", displayFieldValue("tokenList", ["a", "b"]))` = `["a", "b"]`
- F3 @ `displayFieldValue` : A raw value is shown as JSON.
  - run `displayFieldValue("raw", { a: 1 })` = `"{\"a\":1}"`
