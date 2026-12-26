# File Clauses: tools/release-notes.mjs

- F1 @ `*` : The three sources, best first.
  - has `(await fromChangelog(version)) ?? fromGit(version) ?? placeholder(version)`
