# File Clauses: module/rules/damage/pipeline.mjs

- F1 @ `STAGE_NAMES` : The stages, in this order.
  - run `STAGE_NAMES` = `["precondition", "base", "crit", "abilityMultiplier", "combinedPercent", "componentAmplification", "band", "flatAttackBonuses", "environment", "zonPenalty", "luckIncreasedDamage", "resistance", "flatReductions", "luckReducedDamage", "block", "totalDamageModifiers", "absorptionAndClamp"]`
- F2 @ `stage2Crit` : The roll is multiplied with the Base Attack.
  - run ``computeDamage({ attacker: { baseAttack: { str: 100 } }, defender: { health: 999 }, attack: { kind: "normal", component: "str" }, base: { sources: [{ unit: "self", component: "str" }] }, multiplier: 2, rolls: { attackMinus: 10 } }).total`` = `180`
- F3 @ `stage4CombinedPercent` : +30% and -30% make nothing, not 91%.
  - run ``computeDamage({ attacker: { baseAttack: { str: 100 }, modifiers: [{ key: "atkUp", value: 30, source: "a" }] }, defender: { health: 999, modifiers: [{ key: "defUp", value: 30, source: "b" }] }, attack: { kind: "normal", component: "str" }, base: { sources: [{ unit: "self", component: "str" }] }, rolls: {} }).total`` = `100`
- F4 @ `stage14Block` : A Block takes 25%, and Pierce ignores it.
  - run ``[false, true].map((pierce) => computeDamage({ attacker: { baseAttack: { str: 100 } }, defender: { health: 999 }, attack: { kind: "np", component: "str", pierce }, base: { sources: [{ unit: "self", component: "str" }] }, reaction: { kind: "block" }, rolls: {} }).total)`` = `[75, 100]`
- F5 @ `stage0Precondition` : One with no Health takes no damage.
  - run `computeDamage({ defender: { health: null } }).flags.negatedBy` = `"invulnerable-by-nature"`
- F6 @ `stage16AbsorptionAndClamp` : Exactly 100 asks for no Injury Roll.
  - run ``[100, 101].map((str) => computeDamage({ attacker: { baseAttack: { str } }, defender: { health: 999 }, attack: { component: "str" }, base: { sources: [{ unit: "self", component: "str" }] }, rolls: {} }).flags.exceededInjuryThreshold)`` = `[false, true]`
