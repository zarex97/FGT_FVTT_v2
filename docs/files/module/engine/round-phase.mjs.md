---
file: module/engine/round-phase.mjs
sha: 8e303f494d0493d7
runs: client (the GM's)
---
# module/engine/round-phase.mjs

Turns the Round to Day or Night, and tells every Unit that listens.

## Does

The change holds for this Round only. It is refused in words when there is no War, no cycle, or the Round is so already.

## Holds

- `setRoundPhase(to)` : `{ok, line, reason}`. `announcePhaseChange(from, to, round)` : also called when a Round turns the phase.

## Connects

- import module/engine/war.mjs, module/engine/board.mjs : the War, its Round and phase
- import module/engine/scheduler.mjs, module/engine/io.mjs : fires `phaseChanged`, writes the override
- late-import module/engine/applier.mjs, module/engine/turn-report.mjs : applies what the event brought, and a card
