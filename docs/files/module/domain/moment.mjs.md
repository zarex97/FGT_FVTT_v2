---
file: module/domain/moment.mjs
sha: 8393867a11179050
runs: everywhere; pure (layer domain)
---
# module/domain/moment.mjs

The Moment: a Round and a Tick, frozen, handed to whatever runs at a boundary.

## Does

What happens at the end of a Turn or Round must read the cycle that ended, but Foundry has moved the clock on by then. So a
boundary names its Moment and hands it on, and nobody reads the live clock. A null part means that there is no clock; a
record read against null is never stale.

## Holds

- `moment(round, tick)` : frozen `{round, tick}`. `NO_MOMENT` : both null.

## Connects

None.
