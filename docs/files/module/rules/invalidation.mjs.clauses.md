# File Clauses: module/rules/invalidation.mjs

- F1 @ `invalidationsFor` : An effect that stops a Unit from acting clears its Master's protection.
  - run `invalidationsFor("effectChanged", { actorId: "a", affectsCanAct: true })` = `["snapshot:a", "board", "masterProtection:a"]`
- F2 @ `invalidationsFor` : An unknown event clears nothing.
  - run `invalidationsFor("odd")` = `[]`
- F3 @ `invalidationsFor` : A move may force a mode, so compulsions are asked again.
  - run `invalidationsFor("tokenMoved", { actorId: "a", partnerId: "b" })` = `["board", "auraIndex", "decoy", "compulsions", "zon:a", "zon:b"]`
