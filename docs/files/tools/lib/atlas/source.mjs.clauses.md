# File Clauses: tools/lib/atlas/source.mjs

- F1 @ `fingerprint` : Other line ends give the same fingerprint.
  - run `fingerprint(Buffer.from("a\r\nb")) === fingerprint(Buffer.from("a\nb"))` = `true`
