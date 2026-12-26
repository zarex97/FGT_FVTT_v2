---
file: module/engine/cooldown.mjs
sha: d0b01b5992e2f24b
runs: client
---
# module/engine/cooldown.mjs

How long an ability is on cooldown after a use, for Skills and Attacks alike.

## Does

The length may depend on a count, on which branch ran, or on what the use did. Some clocks start only when a state ends. A Token may pay the clock
off, without asking. One ability may start others' clocks, and a linked group shares them by the ability's name. An unreadable length is warned of and is none.

## Holds

- `cooldownFor(ability, actorId, {count, unit, use, facts})` : `{cooldowns, spends}`. `settleDelta(ability, actorId, {unit, facts})` : Turns to add after the use.
- `alsoTriggered(ability, actor)`, `sharedAcrossGroup(cooldowns, unit, board)`, `sharedCooldownIntents(intents, unit, board)`, `twinsOf(unit, abilityId, board)`.

## Connects

- import module/domain/tick.mjs, module/domain/resources.mjs : Turns, may the Token be paid
- import module/rules/{count,options,predicate,use-record}.mjs : counts and conditions
- import module/engine/war.mjs : Turns in a Round
