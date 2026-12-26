# File Clauses: module/engine/optional-costs.mjs

- F1 @ `offerOptionalCosts` : One who cannot pay is not asked.
  - before `if (!canPay(unit, spec.cost)) continue` `await accepted(actor, unit, spec)`
- F2 @ `spend` : The card prints the source as it is, not through `shownAbility`.
  - has `<strong>${spec.source}</strong>` ` spends `
