# File Clauses: module/engine/transform.mjs

- F1 @ `lastingTurns` : The sum is taken in Rounds before it becomes Turns.
  - run `lastingTurns({ base: "1◈", per: "½◈" }, 2, 3)` = `6`
- F2 @ `canTransform` : An ability with no form changes nobody.
  - run `canTransform({ id: "u" }, { system: {} }, { units: [] })` = `false`
