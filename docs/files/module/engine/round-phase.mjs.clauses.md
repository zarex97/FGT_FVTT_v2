# File Clauses: module/engine/round-phase.mjs

- F1 @ `setRoundPhase` : It is written before the event is fired.
  - before `await worldIO().setRoundPhase(to, round)` `await announcePhaseChange(from, to, round)`
- F2 @ `announcePhaseChange` : A War without the cycle hears nothing.
  - has `if (from === to || from === "none" || to === "none") return`
