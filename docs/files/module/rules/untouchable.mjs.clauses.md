# File Clauses: module/rules/untouchable.mjs

- F1 @ `touchesOnlyItself` : One phase that names another breaks it.
  - run `[touchesOnlyItself({ targeting: { relations: ["self"] } }), touchesOnlyItself({ targeting: { relations: ["self"] }, phaseTargeting: [{ relations: ["self", "ally"] }] })]` = `[true, false]`
- F2 @ `ghostMayUse` : An Attack is always allowed.
  - has `if (!spec || spec.damage || spec.isAttackSkill) return true;`
- F3 @ `untouchableBy` : Her own abilities reach her.
  - has `unit?.id !== sourceUnitId`
