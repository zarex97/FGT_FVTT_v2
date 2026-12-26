---
file: module/engine/queued-ends.mjs
sha: 89d60d23f5b1891a
runs: client (the GM's)
---
# module/engine/queued-ends.mjs

Holds an End pressed in another's Turn until that Turn is over.

## Does

The queue is a flag on the Combat, for fields, platforms and Modes. It is emptied before anything ends, so an end that throws is not tried again.

## Holds

- `queuedEnds(combat)`, `isQueued(id, combat)`, `queueEnd(entry, combat)`, `cancelEnd(id, combat)`, `payQueuedEnds(combat)`.

## Connects

- import module/engine/war.mjs, module/engine/intents.mjs, module/engine/applier.mjs : the War, a log line, a Mode switched off
- late-import module/engine/fields.mjs, module/engine/platforms.mjs : ends the others
