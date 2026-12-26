# File Clauses: module/rules/delivery.mjs

- F1 @ `deliveryOf` : A stated word beats the Range.
  - run `[deliveryOf({ stated: "melee", reach: 3 }), deliveryOf({ reach: 2 }), deliveryOf({ reach: 1 }), deliveryOf({ reach: 2 }, { rules: { rangedMinimumRange: 3 } })]` = `["melee", "ranged", "melee", "melee"]`
- F2 @ `statedDeliveryOf` : A bare Normal Attack is asked by the distance.
  - run `[statedDeliveryOf(null), statedDeliveryOf({ system: {} })]` = `["normalAttack", null]`
