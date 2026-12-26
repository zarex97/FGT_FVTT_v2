# File Clauses: module/engine/listeners.mjs

- F1 @ `ENGINE_LISTENERS` : These are bound, in this order.
  - has `id: "scheduler"` `id: "hgob"` `id: "movement"` `id: "terrain"` `id: "factionOwnership"` `id: "tokenImage"` `id: "tokenFootprint"` `id: "tokenVision"` `id: "tokenRotation"` `id: "derivedFields"` `id: "markSight"` `id: "invalidation"` `id: "forcedModes"` `id: "concealment"` `id: "sealEnds"` `id: "feignedDefeat"` `id: "copyPick"` `id: "teaching"` `id: "openingChoice"` `id: "playerWaits"` `id: "endTurn"` `id: "gmSlot"` `id: "masterEssences"` `id: "auraGrants"` `id: "intel"`
  - count 25 `{ id: "`
- F2 @ `attachEngineListeners` : Ready is said after the last.
  - before `attach();` `markEngineReady()`
