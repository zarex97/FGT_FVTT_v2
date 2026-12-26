# File Clauses: module/rules/summons.mjs

- F1 @ `expiredSummonIds` : It is gone at its own Tick, and only summons are swept.
  - run `expiredSummonIds({ units: [{ id: "a", kind: "summon", expiresAt: 5 }, { id: "b", kind: "summon", expiresAt: 6 }, { id: "c", kind: "platform", expiresAt: 1 }, { id: "d", kind: "summon" }] }, 5)` = `["a"]`
