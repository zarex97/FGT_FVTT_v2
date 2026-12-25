---
file: module/engine/channel.mjs
sha: 3186597fe9de2630
runs: client (the GM's)
---
# module/engine/channel.mjs

An ability that takes several Turns before it happens, such as raising the Hanging Gardens.

## Does

The Unit may not Act meanwhile. Every Turn counts, from the one it began in, whoever's. Being Attacked ends it. The price of a Noble Phantasm is paid
only when it completes, without asking again whether it can be paid.

## Holds

- `startChannel(actor, ability, phase)`, `channelProgress(channel, tick)` : `{elapsed, complete}`.
- `advanceChannels(units, tick)`, `interruptChannels(defenderIds)`.

## Connects

- emit @hook fgt.channelComplete : with what the ability asked for
- import module/engine/board.mjs, module/engine/war.mjs, module/domain/tick.mjs : the Unit, the Turn, the span
- import module/rules/costs.mjs, module/engine/intents.mjs, module/engine/applier.mjs : the price, written
- late-import module/engine/skill-use.mjs : the price as intents
