# File Clauses: module/engine/io.mjs

- F1 @ `displaceToken` : A push says it is the engine's, so no rule of a Move judges it.
  - has `fgtForced: true` `action: "displace"`
- F2 @ `async log(` : The raw trail is written whole each time, and never cut.
  - has `[...existing, ...entries]`
- F3 @ `freeContractedServants` : A Servant whose time is up with its Master is marked defeated here, not through `defeat`.
  - has `"system.defeated": true, "system.defeatCause": d.cause`
