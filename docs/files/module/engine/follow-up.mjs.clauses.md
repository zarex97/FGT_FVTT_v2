# File Clauses: module/engine/follow-up.mjs

- F1 @ `lockedReactions` : These are forbidden after each answer.
  - run `[{ reaction: "block" }, { reaction: "evade", evaded: true }, { reaction: "evade" }].map(lockedReactions)` = `[["evade", "nothing"], ["nothing"], []]`
- F2 @ `offerFollowUp` : The offer is claimed before anything is awaited.
  - before `claimed.add(key)` `await chooseFor(attackerDoc`
