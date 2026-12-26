---
file: module/engine/scheduler-hooks.mjs
sha: d65e30f351c11391
runs: client (the War's GM)
---
# module/engine/scheduler-hooks.mjs

Runs everything a Turn's or a Round's end and start owe, in one order, when the Combat moves on.

## Does

One GM connection claims each boundary, so two tabs do not both run it. The Turn that ended comes first and is read at its own Round and tick; then the
clock moves, the new Round's order is rolled, the Turn is opened, and its start runs. What each step did is said on cards. If it breaks, the Turn is opened
anyway. It also counts the Grail's contest and names the winner once, and ends what a Mode switched off held.

## Holds

- `Scheduler` : `attachBoundaries()` at the start of `ready`, `attach()` later.

## Connects

- hear @hook combatTurnChange, @hook combatRound, @hook deleteCombat : the Combat moves or ends
- hear @hook updateItem : a Mode went off
- emit @hook fgtVictory : the War is won
- import module/engine/scheduler.mjs : what is owed
- import module/domain/{moment,tick}.mjs, module/rules/{control,environment,registry,relations,schedule-claim}.mjs : when, the Grail, who may run it
- import module/engine/{applier,board,io,war,turn-order,turn-opening,engine-ready}.mjs : the writes, the Turn
- import module/engine/{fields,terrain,queued-ends,state-history,field-report,turn-report}.mjs : fields, ground, records, cards
- late-import module/engine/{applier,board,intents,public-identity,skill-use}.mjs : the writes for a Mode that ended
- late-import module/engine/{bug-space,channel,dimension,effect-extension,form-range,gm-slot,intel,legion,modes,platforms,round-phase,schedule,teaching,transform}.mjs : each has its own step
