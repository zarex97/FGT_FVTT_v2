# File Clauses: module/rules/difficulty.mjs

- F1 @ `luckChecksApply` : There is no Luck Check below Expert.
  - run `["beginner", "intermediate", "expert", "lunatic", "odd"].map(luckChecksApply)` = `[false, false, true, true, true]`
- F2 @ `damageModifiersApply` : Only Beginner plays without the damage modifiers.
  - run `["beginner", "intermediate", undefined].map(damageModifiersApply)` = `[false, true, true]`
