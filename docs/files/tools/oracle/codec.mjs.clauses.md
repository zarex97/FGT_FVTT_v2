# File Clauses: tools/oracle/codec.mjs

- F1 @ `encode` : What JSON lacks has a mark.
  - run `encode({ a: new Set([1]), b: Infinity, c: undefined })` = `{ a: { $set: [1] }, b: { $num: "inf" } }`
