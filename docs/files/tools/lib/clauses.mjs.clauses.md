# File Clauses: tools/lib/clauses.mjs

- F1 @ `abbreviate` : First letters, without small words; a single word gives two letters.
  - run `["Avyssos of Labrys", "Riding", "Class: X Y"].map(abbreviate)` = `["AL", "RI", "CL"]`
- F2 @ `parseCharacterSheet` : A numbered rule and its Cooldown are two Clauses.
  - run `allClauses(parseCharacterSheet("**A**\n(A) Big Blow — Rank: B\n1\\. It hits. Cooldown: 3◈")).map((c) => [c.ref, c.claim])` = `[["BB.1", "It hits"], ["BB.cd", "Cooldown: 3◈"]]`
