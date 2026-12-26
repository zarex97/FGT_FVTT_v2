# File Clauses: tools/lib/atlas/docs.mjs

- F1 @ `readTwin` : A File Clause with no check is refused.
  - run `` readTwin("# x\n- F1 @ `*` : It is so.").wrong `` = `["F1 has no check"]`
