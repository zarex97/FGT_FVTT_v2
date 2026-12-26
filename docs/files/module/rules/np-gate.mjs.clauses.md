# File Clauses: module/rules/np-gate.mjs

- F1 @ `gateRoundFor` : An Assassin opens in Round 4, and no shift opens before Round 1.
  - run `[gateRoundFor({ servantClasses: ["saber"] }), gateRoundFor({ servantClasses: ["caster", "assassin"] }), gateRoundFor({ servantClasses: ["assassin"], npGateShifts: [{ rounds: 4 }] })]` = `[6, 4, 1]`
- F2 @ `npAvailableTurn` : A cooldown raised early is added to the gate.
  - run `[0, 3].map((gatedDelay) => npAvailableTurn({}, { isNP: true, cooldown: { gatedDelay } }, null, { turnsPerRound: 3 }))` = `[16, 19]`
- F3 @ `isGated` : A sheet may free its NP.
  - run `[isGated({ categorizedAsNP: true }), isGated({ isNP: true, ignoresNPGate: true }), isGated({})]` = `[true, false, false]`
