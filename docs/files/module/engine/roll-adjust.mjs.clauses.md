# File Clauses: module/engine/roll-adjust.mjs

- F1 @ `adjustmentFor` : Only a grant for outside combat counts, for this check or any.
  - run ``["outsideCombat", "self"].map((scope) => adjustmentFor({ checkModifiers: [{ playerAdjustable: true, scope, check: "any", max: 3 }] }, "evade"))`` = `[3, 0]`
- F2 @ `offerRollAdjustment` : The answer is held within the grant.
  - has `Math.max(-max, Math.min(max, Math.trunc(Number(answer?.delta) || 0)))`
