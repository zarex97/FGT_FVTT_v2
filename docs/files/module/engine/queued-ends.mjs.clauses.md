# File Clauses: module/engine/queued-ends.mjs

- F1 @ `payQueuedEnds` : The queue is empty before the first end runs.
  - before `await combat.setFlag("fgt", FLAG, [])` `for (const entry of due)`
- F2 @ `queueEnd` : A second press queues nothing more.
  - has `if (isQueued(entry.id, combat)) return true`
