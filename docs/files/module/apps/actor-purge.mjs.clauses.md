# File Clauses: module/apps/actor-purge.mjs

- F1 @ `#onPurge` : It asks, then deletes tokens, mentions and actors in that order.
  - before `if (!confirmed) return` `deleteEmbeddedDocuments("Token"` `await repairReferences(` `Actor.deleteDocuments(`
- F2 @ `ActorPurge.open` : A player cannot open it.
  - before `if (!game.user.isGM)` `new ActorPurge()`
