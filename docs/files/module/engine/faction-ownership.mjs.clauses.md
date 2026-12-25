# File Clauses: module/engine/faction-ownership.mjs

- F1 @ `syncOne` : A player outside the Faction goes to none.
  - has `const want = owners.has(user.id) ? ownerLevel : NONE`
