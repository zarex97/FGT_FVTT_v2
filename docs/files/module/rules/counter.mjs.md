---
file: module/rules/counter.mjs
sha: 767e821afd9789c8
runs: pure (layer rules)
---
# module/rules/counter.mjs

What may be used as a Counter, who may Counter a Counter, and when a Servant takes it for its Master.

## Does

Every Attack answers a Counter, and every used Noble Phantasm, and what says that it counts as the Attack; `cannotCounter` beats
all three. The Unit a Counter was aimed at never Counters it. A bystander may, only under `collateral`. A Counter against a Master
goes to the nearest guard within 2 panels that can act.

## Holds

- `MAX_COUNTER_DEPTH` : 8. `COUNTER_CHAIN_MODES` : `strict` first. `COUNTER_REDIRECT_PANELS` : 2.
- `answersACounter(item)`, `counterOffer(items)`, `counterRefusal(item, verdict)` : a reason or null.
- `counterMustCatchAttacker(item)`, `mayCounterAgain(process, defenderId, mode)`, `counterRedirect(target, board)` : a Unit id or null.

## Connects

- import module/domain/geometry.mjs : distance, anchor to anchor
- import module/rules/ability-use.mjs : what is an Attack
- import module/rules/relations.mjs : who guards a Master
