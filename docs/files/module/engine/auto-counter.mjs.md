---
file: module/engine/auto-counter.mjs
sha: af14bc062f81963b
runs: client (the GM's memory)
---
# module/engine/auto-counter.mjs

A queue of Counters that happen by themselves, such as Fragarach.

## Does

Being Attacked and being debuffed by the same Unit in one exchange queue one Counter. While the queue is being emptied nothing is added, so a Counter
cannot call another. The Attack itself is made by `module/engine/attack.mjs`. The queue is lost on a reload.

## Holds

- `provoke({bearer, provokerId, cause})` : was it queued. `takePending(holds)` : takes all but those held back. `pendingCount()`.
- `whileDraining(fn)`, `isDraining()`. `debuffsIn(intents)` : whom a batch debuffed, and by whom.

## Connects

- import module/rules/effect-instance.mjs : what is a debuff
